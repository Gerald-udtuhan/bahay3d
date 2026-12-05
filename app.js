// Bahay3D — free 3D home designer (Three.js, MIT) with Poly Haven CC0 assets
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { OBB } from 'three/addons/math/OBB.js';
import { t, lang, setLang, applyStatic } from './i18n.js';
import { setRenderer, onPending, mat, surfaceMaterial, FLOORS, WALL_FINISHES, ROOFS, OUTDOOR, loadModel, emissiveMats, woodGrainTex, matGlass } from './assets.js';
import { CATALOG, B, WALL_H, SLAB, LEVEL_H, WALL_T, FLOOR_Y } from './furniture.js';
import { STYLES, STYLE_GROUPS, makeHouse } from './styles.js';

const GRID = 0.25, DOOR_H = 2.1, SILL_H = 0.9, WIN_TOP = 2.1, CUT_H = 1.15, MAX_LEVELS = 3;
const $ = s => document.querySelector(s);
const nm = o => o[lang] || o.en;
const levelY = l => l * LEVEL_H;
const mobileMQ = matchMedia('(max-width: 900px), (pointer: coarse) and (max-width: 1366px)');
let isMobile = mobileMQ.matches;
document.body.classList.toggle('mobile', isMobile);
mobileMQ.addEventListener('change', e => { isMobile = e.matches; document.body.classList.toggle('mobile', isMobile); updateFab(); updateHint(); });
const HDRI_URL = 'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloofendal_48d_partly_cloudy_puresky_1k.hdr';

// ---------------------------------------------------------------- renderer / scene
const canvas = $('#c'), view = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.25 : 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.localClippingEnabled = true;
setRenderer(renderer);

const labelRenderer = new CSS2DRenderer();
labelRenderer.domElement.className = 'labels';
view.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 3000);
camera.position.set(12, 13, 16);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 1.5;
controls.maxDistance = 80;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };

const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = roomEnv;

const sky = new Sky();
sky.scale.setScalar(1200);
scene.add(sky);
const su = sky.material.uniforms;
su.turbidity.value = 5; su.rayleigh.value = 1.4; su.mieCoefficient.value = 0.005; su.mieDirectionalG.value = 0.8;

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(isMobile ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 140 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xdfeaff, 0x5a4a3a, 0.5);
scene.add(hemi);

const wallsGroup = new THREE.Group(), floorsGroup = new THREE.Group(), itemsGroup = new THREE.Group(), roofGroup = new THREE.Group(), labelsGroup = new THREE.Group(), preview = new THREE.Group();
scene.add(wallsGroup, floorsGroup, itemsGroup, roofGroup, labelsGroup, preview);

let groundMesh = null;
function buildGround() {
  if (groundMesh) scene.remove(groundMesh);
  const geo = new THREE.PlaneGeometry(600, 600), uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 600, uv.getY(i) * 600);
  groundMesh = new THREE.Mesh(geo, surfaceMaterial(OUTDOOR.grass, 'grass', { pbr: state.pbr, color: '#8fb86a' }));
  groundMesh.rotation.x = -Math.PI / 2; groundMesh.position.y = -0.03; groundMesh.receiveShadow = true;
  scene.add(groundMesh);
}

// ---------------------------------------------------------------- state
const uid = () => Math.random().toString(36).slice(2, 9);
let state;
const history = [];
const future = [];
const snapshot = () => { history.push(JSON.stringify(state)); future.length = 0; if (history.length > 60) history.shift(); };
const save = () => { try { localStorage.setItem('bahay3d', JSON.stringify(state)); } catch {} };
const DEFAULTS = { wallColor: '#ece6dc', wallFinish: 'paint', time: 15, cutaway: false, hq: !isMobile, roof: true, costRate: 30000, dims: false, models: true, pbr: true, roofStyle: 'grey', roofShape: 'gable', roofPitch: 27, level: 0, levels: 1 };

function migrate(s) {
  s = { ...DEFAULTS, ...s };
  s.walls.forEach(w => { w.level ??= 0; w.openings ||= []; });
  s.floors = s.floors.map(f => f.pts ? { level: 0, ...f } : { id: f.id, level: f.level ?? 0, mat: f.mat === 'oak' || FLOORS[f.mat] ? f.mat : 'oak', pts: [[f.x1, f.z1], [f.x2, f.z1], [f.x2, f.z2], [f.x1, f.z2]] });
  s.items = s.items.filter(i => CATALOG[i.type]); s.items.forEach(i => { i.level ??= 0; i.scale ||= [1, 1, 1]; i.elev ??= 0; });
  s.levels = Math.max(s.levels, 1 + Math.max(0, ...s.walls.map(w => w.level), ...s.floors.map(f => f.level), ...s.items.map(i => i.level)));
  s.level = Math.min(s.level, s.levels - 1);
  return s;
}
function sampleHouse() {
  const W = (a, b, openings = []) => ({ id: uid(), a, b, level: 0, openings: openings.map(o => ({ id: uid(), ...o })) });
  const I = (type, x, z, rot = 0, color) => ({ id: uid(), type, x, z, rot, level: 0, scale: [1, 1, 1], color: color || CATALOG[type].color });
  const F = (x1, z1, x2, z2, m) => ({ id: uid(), level: 0, mat: m, pts: [[x1, z1], [x2, z1], [x2, z2], [x1, z2]] });
  const P = Math.PI;
  return {
    ...DEFAULTS,
    walls: [
      W([-5, -4], [5, -4], [{ type: 'window', d: 2.5, w: 1.6 }, { type: 'window', d: 8, w: 1.4 }]),
      W([5, -4], [5, 4], [{ type: 'window', d: 2.4, w: 1.4 }, { type: 'window', d: 6.6, w: 0.8 }]),
      W([5, 4], [-5, 4], [{ type: 'window', d: 5.3, w: 1.2 }, { type: 'door', d: 7.3, w: 1.0 }, { type: 'window', d: 9.0, w: 1.2 }]),
      W([-5, 4], [-5, -4], [{ type: 'window', d: 6, w: 1.2 }]),
      W([1, -4], [1, 4], [{ type: 'door', d: 6.2, w: 0.9 }]),
      W([1, 1], [5, 1], [{ type: 'door', d: 0.75, w: 0.9 }]),
      { ...W([2.5, 1], [2.5, 4], [{ type: 'door', d: 1.5, w: 0.8 }]), finish: 'tiles' },
    ],
    floors: [F(-5, -4, 1, 0, 'tile'), F(-5, 0, 1, 4, 'oak'), F(1, -4, 5, 1, 'herringbone'), F(1, 1, 2.5, 4, 'oak'), F(2.5, 1, 5, 4, 'marble')],
    items: [
      I('kitchen', -3.5, -3.6), I('fridge', -1.8, -3.55),
      I('dining', -2.6, -1.6), I('chair', -3.0, -2.25), I('chair', -2.2, -2.25), I('chair', -3.0, -0.95, P), I('chair', -2.2, -0.95, P),
      I('tv', -4.72, 2.0, P / 2), I('rug', -3.0, 2.0, P / 2), I('coffee', -3.0, 2.0, P / 2), I('sofa', -1.3, 2.0, -P / 2),
      I('armchair', -3.0, 3.45, P), I('plant', 0.55, 3.55), I('lamp', 0.5, 0.45), I('shelf', -4.78, 0.5, P / 2),
      I('bed', 3.0, -2.78), I('nightstand', 1.85, -3.7), I('nightstand', 4.15, -3.7), I('wardrobe', 4.62, -0.35, -P / 2), I('rug', 3.0, -1.0, 0, '#b7a1a0'), I('lamp', 1.4, 0.55),
      I('toilet', 4.7, 2.2, -P / 2), I('sink', 3.6, 1.32), I('shower', 4.5, 3.5, P),
      I('path', -2.3, 5.1), I('path', -2.3, 7.1), I('tree', -8, 6), I('tree', 8, -5), I('tree', 9, 4),
      I('bush', -4, 4.8), I('bush', -0.6, 4.8), I('bush', 3, 4.8), I('gardenLamp', -1.4, 6.2),
      I('ceilingLamp', -3.0, 2.0), I('ceilingLamp', -2.6, -1.6), I('ceilingLamp', 3.0, -1.6), I('curtains', -0.3, 3.86, P), I('curtains', -4.0, 3.86, P), I('curtains', 3.0, -3.86),
      I('pool', 2.5, -8, P / 2), I('deck', -2.5, -7.5), I('patioSet', -2.5, -7.5), I('bench', 2.5, -10.6),
    ],
  };
}
function loadState() {
  try { const s = JSON.parse(localStorage.getItem('bahay3d')); if (s && s.walls) return migrate(s); } catch {}
  return sampleHouse();
}

// ---------------------------------------------------------------- world-space UVs
function worldUV(geo, ox = 0, oy = 0, oz = 0) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + ox, y = p.getY(i) + oy, z = p.getZ(i) + oz, nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (nx > 0.5) uv.setXY(i, z, y); else if (ny > 0.5) uv.setXY(i, x, z); else uv.setXY(i, x, y);
  }
  return geo;
}

// ---------------------------------------------------------------- walls
const cutPlanesFor = level => (state.cutaway && level === state.level) ? [new THREE.Plane(new THREE.Vector3(0, -1, 0), levelY(level) + CUT_H)] : [];
const wallMaterial = w => {
  const finish = WALL_FINISHES[w.finish || state.wallFinish] ? (w.finish || state.wallFinish) : 'paint';
  return surfaceMaterial(WALL_FINISHES[finish], 'wall-' + finish, { color: w.color || state.wallColor, pbr: state.pbr });
};
function doorModel(s, e) {
  const g = new THREE.Group(), w = e - s, D = WALL_T + 0.03, ft = 0.06;
  const fm = mat('doorframe', () => new THREE.MeshStandardMaterial({ color: '#f2efe9', roughness: 0.45 }));
  const dm = mat('doorwood', () => new THREE.MeshPhysicalMaterial({ color: '#8a5a36', map: woodGrainTex, roughness: 0.45, clearcoat: 0.3 }));
  const hm = mat('doorhandle', () => new THREE.MeshStandardMaterial({ color: '#c9c4b8', metalness: 1, roughness: 0.25 }));
  g.add(B(ft, DOOR_H, D, fm, s + ft / 2, DOOR_H / 2, 0, 0), B(ft, DOOR_H, D, fm, e - ft / 2, DOOR_H / 2, 0, 0), B(w, ft, D, fm, (s + e) / 2, DOOR_H - ft / 2, 0, 0));
  const pw = w - ft * 2 - 0.01, ph = DOOR_H - ft - 0.01, hinge = new THREE.Group();
  hinge.position.set(s + ft, 0, WALL_T / 2 - 0.02); hinge.rotation.y = -1.15;
  hinge.add(B(pw, ph, 0.04, dm, pw / 2, ph / 2 + 0.005, 0, 0.005));
  for (const y of [0.55, 1.5]) hinge.add(B(pw - 0.18, 0.75, 0.012, dm, pw / 2, y, 0.022, 0.006), B(pw - 0.18, 0.75, 0.012, dm, pw / 2, y, -0.022, 0.006));
  hinge.add(B(0.13, 0.02, 0.02, hm, pw - 0.13, 1.0, 0.05, 0.008), B(0.13, 0.02, 0.02, hm, pw - 0.13, 1.0, -0.05, 0.008));
  g.add(hinge);
  return g;
}
const winSill = o => o.sill ?? SILL_H, winTop = o => o.top ?? WIN_TOP;
function windowModel(s, e, o = {}) {
  const sill = winSill(o), top = winTop(o), capiz = o.kind === 'capiz';
  const g = new THREE.Group(), w = e - s, h = top - sill, cy = (sill + top) / 2, cx = (s + e) / 2, ft = 0.05, D = 0.08;
  const fm = capiz ? mat('capizframe', () => new THREE.MeshPhysicalMaterial({ color: '#5a3b25', map: woodGrainTex, roughness: 0.5 }))
    : o.kind === 'dark' ? mat('darkframe', () => new THREE.MeshStandardMaterial({ color: '#26282b', roughness: 0.4, metalness: 0.5 }))
    : mat('winframe', () => new THREE.MeshStandardMaterial({ color: '#f5f3ef', roughness: 0.35 }));
  g.add(B(ft, h, D, fm, s + ft / 2, cy, 0, 0), B(ft, h, D, fm, e - ft / 2, cy, 0, 0), B(w, ft, D, fm, cx, top - ft / 2, 0, 0), B(w, ft, D, fm, cx, sill + ft / 2, 0, 0));
  if (sill > 0.3) g.add(B(w + 0.1, 0.03, WALL_T + 0.08, fm, cx, sill - 0.015, 0, 0.005));
  const nm = Math.max(1, Math.round(w / 0.9));
  for (let i = 1; i < nm; i++) g.add(B(ft * 0.7, h, D * 0.8, fm, s + w * i / nm, cy, 0, 0));
  if (capiz) {
    // traditional capiz shell panes: a fine wooden grid with pearly translucent shells
    const cm = mat('capiz', () => new THREE.MeshPhysicalMaterial({ color: '#f4ecda', roughness: 0.35, transmission: 0.55, thickness: 0.01, sheen: 1, sheenColor: '#fff3df' }));
    const pane = new THREE.Mesh(new THREE.BoxGeometry(w - ft * 2, h - ft * 2, 0.01), cm); pane.position.set(cx, cy, 0); g.add(pane);
    for (let y = sill + 0.12; y < top - 0.05; y += 0.12) g.add(B(w - ft * 2, 0.012, 0.03, fm, cx, y, 0, 0));
    for (let x = s + 0.12; x < e - 0.05; x += 0.12) g.add(B(0.012, h - ft * 2, 0.03, fm, x, cy, 0, 0));
  } else {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w - ft * 2, h - ft * 2, 0.01), matGlass()); glass.position.set(cx, cy, 0); g.add(glass);
  }
  return g;
}
function wallLen(w) { return Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); }
function buildWall(w) {
  const [ax, az] = w.a, [bx, bz] = w.b, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  if (len < 0.05) return null;
  const g = new THREE.Group(); g.position.set(ax, levelY(w.level), az); g.rotation.y = -Math.atan2(dz, dx); g.userData = { kind: 'wall', id: w.id, level: w.level };
  const cut = state.cutaway && w.level === state.level, H = cut ? CUT_H : WALL_H, wm = wallMaterial(w);
  const seg = (x0, x1, y0, y1) => {
    y1 = Math.min(y1, H); if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return;
    const geo = worldUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, WALL_T), (x0 + x1) / 2, (y0 + y1) / 2, 0);
    const m = new THREE.Mesh(geo, wm); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); m.castShadow = m.receiveShadow = true; m.userData.solid = true; g.add(m);
    if (y0 === 0 && !['tiles', 'brick', 'stone'].includes(w.finish)) { const sk = B(x1 - x0, 0.09, WALL_T + 0.024, mat('skirt', () => new THREE.MeshStandardMaterial({ color: '#f4f1ec', roughness: 0.4 })), (x0 + x1) / 2, 0.045, 0, 0); sk.castShadow = false; g.add(sk); }
  };
  let cur = -WALL_T / 2;
  for (const o of [...w.openings].sort((p, q) => p.d - q.d)) {
    const s = o.d - o.w / 2, e = o.d + o.w / 2;
    seg(cur, s, 0, WALL_H);
    if (o.type === 'door') { seg(s, e, DOOR_H, WALL_H); g.add(doorModel(s, e)); }
    else {
      seg(s, e, 0, winSill(o)); seg(s, e, winTop(o), WALL_H); g.add(windowModel(s, e, o));
      // glass you cannot walk through: collision-only box (not rendered)
      if (winSill(o) < 0.6) (g.userData.blocks ||= []).push(new THREE.Box3(new THREE.Vector3(s, winSill(o), -0.03), new THREE.Vector3(e, winTop(o), 0.03)));
    }
    cur = e;
  }
  seg(cur, len + WALL_T / 2, 0, WALL_H);
  const planes = cutPlanesFor(w.level);
  if (planes.length) g.traverse(o => { if (o.isMesh && !o.userData.solid) { o.material = o.material.clone(); o.material.clippingPlanes = planes; } });
  return g;
}

// ---------------------------------------------------------------- floors, ceilings, roof
const polyArea = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const centroid = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
function buildFloor(f) {
  const F = FLOORS[f.mat] || FLOORS.oak, th = f.level ? SLAB : 0.04;
  const shape = new THREE.Shape(f.pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: th, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2); geo.translate(0, levelY(f.level) + FLOOR_Y - th, 0);
  const m = new THREE.Mesh(geo, surfaceMaterial(F, 'floor-' + f.mat, { pbr: state.pbr }));
  m.receiveShadow = true; m.castShadow = f.level > 0; m.userData = { kind: 'floor', id: f.id, level: f.level };
  const [cx, cz] = centroid(f.pts), area = polyArea(f.pts);
  const light = new THREE.PointLight('#ffe2bd', 0, 0, 2); light.position.set(cx, levelY(f.level) + WALL_H - 0.3, cz); light.userData.base = Math.min(14, 2 + area * 0.5); m.add(light);
  // ceiling: faces down, so it is invisible from the orbit camera above
  const cg = new THREE.ShapeGeometry(new THREE.Shape(f.pts.map(([x, z]) => new THREE.Vector2(x, z)))); cg.rotateX(Math.PI / 2); cg.translate(0, levelY(f.level) + WALL_H - 0.002, 0);
  if (!f.noCeil) {
    const ceil = new THREE.Mesh(cg, mat('ceiling', () => new THREE.MeshStandardMaterial({ color: '#f6f4f0', roughness: 0.95 })));
    ceil.userData.ceiling = true; ceil.receiveShadow = true; m.add(ceil);
  }
  if (f.canopy) {
    // porch / veranda roof: a thin slab over the floor, shown with the roof
    const cs = new THREE.Shape(f.pts.map(([x, z]) => new THREE.Vector2(x, -z))), cgeo = new THREE.ExtrudeGeometry(cs, { depth: 0.14, bevelEnabled: false });
    cgeo.rotateX(-Math.PI / 2); cgeo.translate(0, levelY(f.level) + WALL_H, 0); worldUV(cgeo);
    const cm = new THREE.Mesh(cgeo, surfaceMaterial(ROOFS[state.roofStyle] || ROOFS.grey, 'roof-' + state.roofStyle, { pbr: state.pbr }));
    cm.castShadow = cm.receiveShadow = true; cm.userData.ceiling = true; m.add(cm);
  }
  if (state.dims) {
    const div = document.createElement('div'); div.className = 'dim area'; div.textContent = `${area.toFixed(1)} m²`;
    const lab = new CSS2DObject(div); lab.position.set(cx, levelY(f.level) + 0.1, cz); m.add(lab);
  }
  return m;
}
const ROOF_SHAPES = {
  gable:  { en: 'Gable', fil: 'Gable (dalawang bagsak)', pitch: 27 },
  hip:    { en: 'Hip', fil: 'Hip (apat na bagsak)', pitch: 24 },
  steep:  { en: 'Steep gable', fil: 'Matarik na gable', pitch: 45 },
  aframe: { en: 'A-frame', fil: 'A-frame', pitch: 60 },
  shed:   { en: 'Shed / skillion', fil: 'Shed (isang bagsak)', pitch: 10 },
  flat:   { en: 'Flat (roof deck)', fil: 'Patag (roof deck)', pitch: 0 },
  dome:   { en: 'Geodesic dome', fil: 'Geodesic dome', pitch: 0 },
};
// Roof rectangles: for each level, the wall footprint that is not covered by the level above.
function roofRects() {
  const box = l => { const ws = state.walls.filter(w => w.level === l); if (!ws.length) return null; const xs = ws.flatMap(w => [w.a[0], w.b[0]]), zs = ws.flatMap(w => [w.a[1], w.b[1]]); return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), level: l, ws }; };
  const out = [], top = Math.max(0, ...state.walls.map(w => w.level));
  for (let l = 0; l <= top; l++) {
    const r = box(l), up = box(l + 1); if (!r) continue;
    if (!up) { out.push(r); continue; }
    const e = 0.3, fullZ = up.z0 <= r.z0 + e && up.z1 >= r.z1 - e, fullX = up.x0 <= r.x0 + e && up.x1 >= r.x1 - e;
    if (fullZ && fullX) continue;
    if (fullZ && up.x0 <= r.x0 + e && up.x1 < r.x1 - 1) out.push({ ...r, x0: up.x1 });
    else if (fullZ && up.x1 >= r.x1 - e && up.x0 > r.x0 + 1) out.push({ ...r, x1: up.x0 });
    else if (fullX && up.z0 <= r.z0 + e && up.z1 < r.z1 - 1) out.push({ ...r, z0: up.z1 });
    else if (fullX && up.z1 >= r.z1 - e && up.z0 > r.z0 + 1) out.push({ ...r, z1: up.z0 });
  }
  return out;
}
function slopedRoofGeo(L, S, pitch, ov, hip, ovEnd = ov) {
  // hip (or pyramid) roof surface with a little thickness; ridge along X
  const tp = Math.tan(pitch), hw = S / 2, hl = L / 2, X = hl + (hip ? ov : ovEnd), Z = hw + ov, ey = -ov * tp, ry = hw * tp, rl = hip ? Math.max(0, hl - hw) : X;
  const quads = [
    [[-X, ey, Z], [X, ey, Z], [rl, ry, 0], [-rl, ry, 0]],
    [[X, ey, -Z], [-X, ey, -Z], [-rl, ry, 0], [rl, ry, 0]],
  ];
  const tris = hip ? [[[X, ey, Z], [X, ey, -Z], [rl, ry, 0]], [[-X, ey, -Z], [-X, ey, Z], [-rl, ry, 0]]] : [];
  const pos = [], uv = [], push = (p, dy = 0) => { pos.push(p[0], p[1] + dy, p[2]); uv.push(p[0], p[2] / Math.cos(pitch)); };
  const face = (pts, dy, flip) => { const ord = pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; const o = flip ? [...ord].reverse() : ord; for (const i of o) push(pts[i], dy); };
  for (const q of [...quads, ...tris]) { face(q, 0, false); face(q, -0.09, true); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals(); return geo;
}
function buildRoof() {
  clearGroup(roofGroup);
  const shape = ROOF_SHAPES[state.roofShape] ? state.roofShape : 'gable';
  const rm = surfaceMaterial(ROOFS[state.roofStyle] || ROOFS.grey, 'roof-' + state.roofStyle, { pbr: state.pbr });
  for (const r of roofRects()) {
    const along = r.x1 - r.x0 >= r.z1 - r.z0, L = (along ? r.x1 - r.x0 : r.z1 - r.z0) + WALL_T, S = (along ? r.z1 - r.z0 : r.x1 - r.x0) + WALL_T;
    const baseY = levelY(r.level) + WALL_H, gm = wallMaterial(r.ws[0]);
    const g = new THREE.Group(); g.position.set((r.x0 + r.x1) / 2, baseY, (r.z0 + r.z1) / 2); if (!along) g.rotation.y = Math.PI / 2; g.userData.level = r.level;
    const add = m => { m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const deg = shape === 'aframe' ? 60 : (state.roofPitch || ROOF_SHAPES[shape].pitch), pitch = THREE.MathUtils.degToRad(deg);
    if (shape === 'flat') {
      add(new THREE.Mesh(worldUV(new THREE.BoxGeometry(L + 0.5, 0.28, S + 0.5)), rm)).position.y = 0.14;
      for (const sz of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(L + 0.5, 0.5, 0.12), gm)).position.set(0, 0.5, sz * (S / 2 + 0.19));
      for (const sx of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, S + 0.5), gm)).position.set(sx * (L / 2 + 0.19), 0.5, 0);
    } else if (shape === 'dome') {
      const R = Math.hypot(Math.hypot(L, S) / 2, WALL_H + 0.6), d = add(new THREE.Mesh(new THREE.SphereGeometry(R, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2),
        mat('dome', () => new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: 0.55, flatShading: true }))));
      d.position.y = -WALL_H - 0.02;
      const struts = add(new THREE.LineSegments(new THREE.WireframeGeometry(d.geometry), new THREE.LineBasicMaterial({ color: '#9a9690' }))); struts.position.copy(d.position); struts.scale.setScalar(1.002);
    } else if (shape === 'shed') {
      const rise = S * Math.tan(pitch), ov = 0.45, slope = (S + 2 * ov) / Math.cos(pitch);
      const p = add(new THREE.Mesh(worldUV(new THREE.BoxGeometry(L + 2 * ov, 0.1, slope)), rm)); p.rotation.x = -pitch; p.position.y = rise / 2 + 0.06;
      const tri = new THREE.Shape([new THREE.Vector2(-S / 2, 0), new THREE.Vector2(S / 2, 0), new THREE.Vector2(-S / 2, rise)]);
      for (const sx of [-1, 1]) { const geo = new THREE.ExtrudeGeometry(tri, { depth: WALL_T, bevelEnabled: false }); geo.translate(0, 0, -WALL_T / 2); geo.rotateY(Math.PI / 2); add(new THREE.Mesh(geo, gm)).position.x = sx * (L / 2 - WALL_T / 2); }
    } else {
      const hip = shape === 'hip', ov = shape === 'aframe' ? baseY / Math.tan(pitch) : 0.5;
      add(new THREE.Mesh(slopedRoofGeo(L, S, pitch, ov, hip, 0.5), rm)).position.y = 0.06;
      if (!hip) {
        const half = S / 2, rise = half * Math.tan(pitch), tri = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise)]);
        for (const sx of [-1, 1]) { const geo = new THREE.ExtrudeGeometry(tri, { depth: WALL_T, bevelEnabled: false }); geo.translate(0, 0, -WALL_T / 2); geo.rotateY(Math.PI / 2); add(new THREE.Mesh(geo, gm)).position.x = sx * (L / 2 - WALL_T / 2); }
      }
    }
    roofGroup.add(g);
  }
}

// ---------------------------------------------------------------- items
const itemObjs = new Map();
function localBoxOf(content) { const tmp = new THREE.Group(); tmp.add(content); tmp.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(tmp); tmp.remove(content); return b; }
function setContent(wrap, content) {
  if (wrap.userData.content) { wrap.remove(wrap.userData.content); }
  if (wrap.userData.ceiling) content.position.y += WALL_H - FLOOR_Y - localBoxOf(content).max.y;
  wrap.userData.localBox = localBoxOf(content); wrap.add(content); wrap.userData.content = content;
}
function buildItem(it) {
  const cat = CATALOG[it.type], wrap = new THREE.Group();
  wrap.position.set(it.x, levelY(it.level) + FLOOR_Y + (it.elev || 0), it.z); wrap.rotation.y = it.rot; wrap.scale.fromArray(it.scale);
  wrap.userData = { kind: 'item', id: it.id, level: it.level, ceiling: !!cat.ceiling };
  setContent(wrap, cat.build(it.color, { pbr: state.pbr }));
  if (cat.light) { const l = new THREE.PointLight('#ffd9a8', 0, 0, 2); l.userData.base = cat.light.base; l.position.y = (cat.ceiling ? WALL_H - FLOOR_Y : 0) + cat.light.y; wrap.add(l); }
  if (cat.ph && state.models && it.model !== false) {
    loadModel(cat.ph).then(m => {
      if (!m || itemObjs.get(it.id) !== wrap || !state.models || it.model === false) return;
      const c = m.clone(true); if (cat.phRot) c.rotation.y = cat.phRot;
      setContent(wrap, c); if (selected?.id === it.id) updateSelBox(); updateDims(); refreshVisibility();
    });
  }
  return wrap;
}
function clearGroup(g) { while (g.children.length) { const c = g.children.pop(); c.traverse(o => { if (o.isCSS2DObject) o.element.remove(); }); } }
function rebuildWalls() { clearGroup(wallsGroup); for (const w of state.walls) { const g = buildWall(w); if (g) wallsGroup.add(g); } buildRoof(); updateDims(); refreshVisibility(); }
function rebuildFloors() { clearGroup(floorsGroup); for (const f of state.floors) floorsGroup.add(buildFloor(f)); refreshVisibility(); updateEstimate(); }
function rebuildItems() { clearGroup(itemsGroup); itemObjs.clear(); for (const it of state.items) { const o = buildItem(it); itemsGroup.add(o); itemObjs.set(it.id, o); } refreshVisibility(); }
function rebuildItem(it) { setTimeout(updateEstimate); const old = itemObjs.get(it.id); if (old) itemsGroup.remove(old); const o = buildItem(it); itemsGroup.add(o); itemObjs.set(it.id, o); refreshVisibility(); updateSelBox(); }
function rebuildAll() { buildGround(); rebuildWalls(); rebuildFloors(); rebuildItems(); updateSelBox(); updatePanel(); syncUI(); applyTime(); }

// ---------------------------------------------------------------- dimensions
function updateDims() {
  clearGroup(labelsGroup);
  if (!state.dims) return;
  for (const w of state.walls) {
    if (w.level > state.level) continue;
    const len = wallLen(w), div = document.createElement('div'); div.className = 'dim'; div.textContent = `${len.toFixed(2)} m`;
    const lab = new CSS2DObject(div), h = state.cutaway && w.level === state.level ? CUT_H : WALL_H;
    lab.position.set((w.a[0] + w.b[0]) / 2, levelY(w.level) + h + 0.25, (w.a[1] + w.b[1]) / 2); labelsGroup.add(lab);
  }
}

// ---------------------------------------------------------------- visibility per level
function refreshVisibility() {
  const lv = state.level;
  for (const g of [wallsGroup, floorsGroup, itemsGroup]) for (const c of g.children) c.visible = c.userData.level <= lv;
  for (const [id, o] of itemObjs) { const it = getItem(id); if (it && o.userData.content) o.userData.content.visible = !(state.cutaway && it.level === lv && CATALOG[it.type].tall); }
  const roofAllowed = state.roof && !state.cutaway;
  let roofOn = false;
  for (const r of roofGroup.children) { r.visible = roofAllowed && lv >= r.userData.level; roofOn ||= r.visible; }
  floorsGroup.traverse(o => { if (o.userData.ceiling) { const l = o.parent.userData.level; o.visible = state.roof && !(state.cutaway && l === lv); o.castShadow = roofOn; } });
  groundPlane.constant = -levelY(lv);
  computeWallOBBs();
}
const isShown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };

// ---------------------------------------------------------------- collision (oriented bounding boxes)
let wallOBBs = [];
// OBB.applyMatrix4 only translates the centre, so off-centre boxes need their centre transformed explicitly
function obbFrom(box, matrix) { const o = new OBB().fromBox3(box), c = o.center.clone().applyMatrix4(matrix); o.center.set(0, 0, 0); o.applyMatrix4(matrix); o.center.copy(c); return o; }
function computeWallOBBs() {
  wallOBBs = []; wallsGroup.updateMatrixWorld(true);
  for (const g of wallsGroup.children) {
    for (const m of g.children) if (m.userData.solid) {
      m.geometry.computeBoundingBox();
      const o = new OBB().fromBox3(m.geometry.boundingBox); o.applyMatrix4(m.matrixWorld); wallOBBs.push({ obb: o, level: g.userData.level });
    }
    for (const b of g.userData.blocks || []) wallOBBs.push({ obb: obbFrom(b, g.matrixWorld), level: g.userData.level });
  }
}
function itemOBB(obj, shrink = 0.03) {
  obj.updateMatrixWorld(true);
  const b = obj.userData.localBox.clone(); b.min.addScalar(shrink); b.max.subScalar(shrink); b.min.y = Math.max(b.min.y, 0.05);
  if (b.isEmpty()) return null;
  return obbFrom(b, obj.matrixWorld);
}
function hitsWall(obj, level) {
  const it = getItem(obj.userData.id); if (!it || CATALOG[it.type].flat) return false;
  const o = itemOBB(obj); if (!o) return false;
  return wallOBBs.some(w => w.level === level && w.obb.intersectsOBB(o));
}

// ---------------------------------------------------------------- lighting / time of day
let nightF = 0, dayF = 1;
function applyTime() {
  const tm = state.time, f = (tm - 6) / 12;
  const elev = Math.sin(Math.PI * THREE.MathUtils.clamp(f, -0.15, 1.15)) * 62;
  const dir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - elev), THREE.MathUtils.degToRad(110 - f * 200));
  su.sunPosition.value.copy(dir);
  sun.position.copy(dir).multiplyScalar(60);
  const day = THREE.MathUtils.smoothstep(elev, -3, 14), gold = 1 - THREE.MathUtils.smoothstep(elev, 4, 30);
  dayF = day;
  sun.intensity = 3.4 * day;
  sun.color.setRGB(1, 1 - 0.3 * gold, 1 - 0.55 * gold);
  hemi.intensity = 0.06 + 0.5 * day;
  scene.environmentIntensity = 0.08 + 0.55 * day;
  renderer.toneMappingExposure = 0.85 + 0.1 * day;
  nightF = THREE.MathUtils.clamp(1 - day * 1.3, 0, 1);
  const hh = Math.floor(tm), mm = Math.round((tm - hh) * 60);
  $('#timeV').textContent = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`;
}
function updateNightLights() {
  const set = o => { if (o.isPointLight) o.intensity = isShown(o) ? nightF * o.userData.base : 0; };
  itemsGroup.traverse(set); floorsGroup.traverse(set); if (ghost) ghost.traverse(set);
  for (const m of emissiveMats) m.emissiveIntensity = nightF * 1.6;
}

// ---------------------------------------------------------------- post processing
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: isMobile ? 0 : 4 }));
composer.addPass(new RenderPass(scene, camera));
let gtao = null;
try { gtao = new GTAOPass(scene, camera, 1, 1); gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1.5, scale: 1.1, samples: 16 }); composer.addPass(gtao); }
catch (e) { console.warn('GTAO unavailable', e); }
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.5, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); labelRenderer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (photo) endPhoto();
}
new ResizeObserver(resize).observe(view);

// ---------------------------------------------------------------- interaction
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let mode = 'select', placing = null, ghost = null, drag = null, roomStart = null, wallPts = [], selected = null, selBox = null;
const measure = $('#measure');

function setNDC(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
function groundPoint() { const p = new THREE.Vector3(); return ray.ray.intersectPlane(groundPlane, p) ? p : null; }
function pick(groups, level) {
  for (const h of ray.intersectObjects(groups, true)) {
    if (!isShown(h.object) || h.object.isCSS2DObject) continue;
    let o = h.object; while (o && !o.userData.kind) o = o.parent;
    if (o && (level === undefined || o.userData.level === level)) return { obj: o, kind: o.userData.kind, id: o.userData.id, point: h.point };
  }
  return null;
}
const snap = v => Math.round(v / GRID) * GRID;
function snapPoint(p) {
  let best = null, bd = 0.35;
  for (const w of state.walls) if (w.level === state.level) for (const q of [w.a, w.b]) { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; best = q; } }
  return best ? [best[0], best[1]] : [snap(p.x), snap(p.z)];
}
const previewMat = new THREE.MeshBasicMaterial({ color: 0xe8a74a, transparent: true, opacity: 0.45, depthWrite: false });
function previewSegs(segs) {
  clearGroup(preview);
  for (const [a, b] of segs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.01) continue;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len + WALL_T, WALL_H, WALL_T), previewMat);
    m.position.set((a[0] + b[0]) / 2, levelY(state.level) + WALL_H / 2, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); preview.add(m);
  }
}
function showMeasure(e, txt) { measure.style.display = txt ? 'block' : 'none'; if (txt) { const r = view.getBoundingClientRect(); measure.style.left = (e.clientX - r.left) + 'px'; measure.style.top = (e.clientY - r.top) + 'px'; measure.textContent = txt; } }

const getItem = id => state.items.find(i => i.id === id);
const getWall = id => state.walls.find(w => w.id === id);
const getFloor = id => state.floors.find(f => f.id === id);

function select(s) { selected = s; updateSelBox(); updatePanel(); updateFab(); }
function updateSelBox() {
  if (selBox) { scene.remove(selBox); selBox.geometry.dispose(); selBox = null; }
  if (!selected) return;
  let obj = null;
  if (selected.kind === 'item') obj = itemObjs.get(selected.id);
  else { const g = selected.kind === 'wall' ? wallsGroup : floorsGroup; obj = g.children.find(c => c.userData.id === selected.id); }
  if (!obj) { selected = null; return; }
  selBox = new THREE.BoxHelper(obj, 0xf3c37a); scene.add(selBox);
}

function setMode(m) {
  mode = m; cancelTransient();
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === m));
  controls.mouseButtons.LEFT = m === 'select' ? THREE.MOUSE.ROTATE : -1;
  controls.mouseButtons.RIGHT = m === 'select' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
  controls.touches.ONE = m === 'select' ? THREE.TOUCH.ROTATE : -1;
  canvas.style.cursor = m === 'select' ? 'default' : 'crosshair';
  updateHint();
  closeSheets();
}
function cancelTransient() {
  if (ghost) { scene.remove(ghost); ghost = null; } placing = null;
  roomStart = null; wallPts = []; clearGroup(preview); measure.style.display = 'none'; $('#doneBtn').hidden = true;
  controls.mouseButtons.LEFT = mode === 'select' ? THREE.MOUSE.ROTATE : -1;
  controls.touches.ONE = mode === 'select' ? THREE.TOUCH.ROTATE : -1;
}
function startPlacing(type) {
  cancelTransient(); if (mode !== 'select') setMode('select');
  const cat = CATALOG[type];
  placing = { type, rot: 0 }; ghost = cat.build(cat.color, { pbr: state.pbr });
  ghost.position.set(controls.target.x, levelY(state.level) + FLOOR_Y + (cat.elev || 0), controls.target.z); scene.add(ghost);
  controls.mouseButtons.LEFT = -1; controls.touches.ONE = -1; updateHint();
  document.body.classList.remove('showLeft');
}
function updateHint() {
  if (photo) return;
  $('#hint').innerHTML = walk ? t(isMobile ? 'mobileWalk' : 'hint.walk') : placing ? (isMobile ? t('tapPlace') : t('hint.place')(nm(CATALOG[placing.type]))) : t((isMobile ? 'mhint.' : 'hint.') + mode);
}

canvas.addEventListener('pointerdown', e => {
  if (walk || photo || e.button !== 0) return;
  setNDC(e);
  if (placing) {
    const gp = groundPoint(); if (gp && e.pointerType !== 'mouse') ghost.position.set(Math.round(gp.x * 20) / 20, ghost.position.y, Math.round(gp.z * 20) / 20);
    snapshot();
    const it = { id: uid(), type: placing.type, x: ghost.position.x, z: ghost.position.z, rot: placing.rot, level: state.level, scale: [1, 1, 1], elev: CATALOG[placing.type].elev || 0, color: CATALOG[placing.type].color };
    state.items.push(it); rebuildItem(it); save();
    if (!e.shiftKey) { cancelTransient(); select({ kind: 'item', id: it.id }); updateHint(); }
    return;
  }
  if (mode === 'select') {
    let h = pick([itemsGroup], state.level);
    if (h) {
      select({ kind: 'item', id: h.id });
      const gp = groundPoint(); snapshot();
      drag = { id: h.id, off: h.obj.position.clone().sub(gp), moved: false };
      controls.enabled = false; return;
    }
    h = pick([wallsGroup], state.level) || pick([floorsGroup], state.level);
    select(h ? { kind: h.kind, id: h.id } : null);
  } else if (mode === 'room') {
    const p = groundPoint(); if (p) roomStart = [snap(p.x), snap(p.z)];
  } else if (mode === 'wall') {
    const p = groundPoint(); if (!p) return;
    const q = snapPoint(p);
    if (wallPts.length) {
      const last = wallPts[wallPts.length - 1];
      if (Math.hypot(q[0] - last[0], q[1] - last[1]) <= 0.1) return;
      snapshot(); state.walls.push({ id: uid(), a: last, b: q, level: state.level, openings: [] });
      if (wallPts.length > 2 && q[0] === wallPts[0][0] && q[1] === wallPts[0][1]) {
        state.floors.push({ id: uid(), level: state.level, mat: 'oak', pts: wallPts.map(p => [...p]) });
        rebuildWalls(); rebuildFloors(); save(); toast(t('floorAdded')); wallPts = []; clearGroup(preview); measure.style.display = 'none'; $('#doneBtn').hidden = true; return;
      }
      rebuildWalls(); save();
    }
    wallPts.push(q); $('#doneBtn').hidden = false;
  } else if (mode === 'door' || mode === 'window') {
    const h = pick([wallsGroup], state.level); if (!h) return toast(t('clickWall'));
    const w = getWall(h.id), dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], len = Math.hypot(dx, dz);
    const ow = mode === 'door' ? 0.9 : 1.2;
    if (len < ow + 0.2) return toast(t('wallShort'));
    let d = ((h.point.x - w.a[0]) * dx + (h.point.z - w.a[1]) * dz) / len;
    d = THREE.MathUtils.clamp(Math.round(d * 20) / 20, ow / 2 + 0.1, len - ow / 2 - 0.1);
    if (w.openings.some(o => Math.abs(o.d - d) < (o.w + ow) / 2 + 0.05)) return toast(t('occupied'));
    snapshot(); w.openings.push({ id: uid(), type: mode, d, w: ow }); rebuildWalls(); updateSelBox(); save();
    toast(t(mode === 'door' ? 'doorAdded' : 'windowAdded'));
    select({ kind: 'wall', id: w.id });
  }
}, { capture: true });

let lastBlockToast = 0;
canvas.addEventListener('pointermove', e => {
  if (walk || photo) return;
  setNDC(e);
  const gp = groundPoint(); if (!gp) return;
  if (placing && ghost) {
    const sn = e.altKey ? 0.01 : 0.05;
    ghost.position.set(Math.round(gp.x / sn) * sn, ghost.position.y, Math.round(gp.z / sn) * sn); ghost.rotation.y = placing.rot;
  } else if (drag) {
    const it = getItem(drag.id), o = itemObjs.get(drag.id), p = gp.add(drag.off);
    const prev = o.position.clone(), wasBlocked = hitsWall(o, it.level);
    o.position.set(Math.round(p.x * 20) / 20, o.position.y, Math.round(p.z * 20) / 20);
    if (!wasBlocked && hitsWall(o, it.level)) {
      o.position.copy(prev);
      if (performance.now() - lastBlockToast > 1500) { toast(t('blocked')); lastBlockToast = performance.now(); }
    }
    it.x = o.position.x; it.z = o.position.z; drag.moved = true; selBox?.update();
  } else if (mode === 'room' && roomStart) {
    const [x1, z1] = roomStart, x2 = snap(gp.x), z2 = snap(gp.z);
    previewSegs([[[x1, z1], [x2, z1]], [[x2, z1], [x2, z2]], [[x2, z2], [x1, z2]], [[x1, z2], [x1, z1]]]);
    showMeasure(e, `${Math.abs(x2 - x1).toFixed(2)} × ${Math.abs(z2 - z1).toFixed(2)} m`);
  } else if (mode === 'wall' && wallPts.length) {
    const q = snapPoint(gp), last = wallPts[wallPts.length - 1];
    previewSegs([[last, q]]); showMeasure(e, `${Math.hypot(q[0] - last[0], q[1] - last[1]).toFixed(2)} m`);
  }
});

window.addEventListener('pointerup', e => {
  if (drag) { if (!drag.moved) history.pop(); else save(); drag = null; controls.enabled = true; }
  if (mode === 'room' && roomStart) {
    setNDC(e); const gp = groundPoint();
    if (gp) {
      const [x1, z1] = roomStart, x2 = snap(gp.x), z2 = snap(gp.z);
      if (Math.abs(x2 - x1) >= 1 && Math.abs(z2 - z1) >= 1) {
        snapshot();
        const c = [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
        for (let i = 0; i < 4; i++) state.walls.push({ id: uid(), a: c[i], b: c[(i + 1) % 4], level: state.level, openings: [] });
        state.floors.push({ id: uid(), level: state.level, mat: 'oak', pts: c });
        rebuildWalls(); rebuildFloors(); save(); toast(t('roomMade'));
      } else toast(t('tooSmall'));
    }
    roomStart = null; clearGroup(preview); measure.style.display = 'none';
  }
});
const finishWall = () => { wallPts = []; clearGroup(preview); measure.style.display = 'none'; $('#doneBtn').hidden = true; };
canvas.addEventListener('dblclick', () => { if (mode === 'wall') finishWall(); });
$('#doneBtn').onclick = finishWall;

function deleteSelected() {
  if (!selected) return; snapshot();
  if (selected.kind === 'item') { state.items = state.items.filter(i => i.id !== selected.id); rebuildItems(); }
  if (selected.kind === 'wall') { state.walls = state.walls.filter(w => w.id !== selected.id); rebuildWalls(); }
  if (selected.kind === 'floor') { state.floors = state.floors.filter(f => f.id !== selected.id); rebuildFloors(); }
  select(null); save();
}
function rotateSelected(deg) {
  if (placing) { placing.rot += THREE.MathUtils.degToRad(deg); if (ghost) ghost.rotation.y = placing.rot; return; }
  if (selected?.kind !== 'item') return;
  snapshot(); const it = getItem(selected.id); it.rot += THREE.MathUtils.degToRad(deg); itemObjs.get(it.id).rotation.y = it.rot; selBox?.update(); updatePanel(); save();
}
function duplicateSelected() {
  if (selected?.kind !== 'item') return; snapshot();
  const src = getItem(selected.id), it = { ...src, scale: [...src.scale], id: uid(), x: src.x + 0.5, z: src.z + 0.5 };
  state.items.push(it); rebuildItem(it); select({ kind: 'item', id: it.id }); save();
}
function undo() { if (!history.length) return toast(t('nothingUndo')); future.push(JSON.stringify(state)); state = migrate(JSON.parse(history.pop())); select(null); rebuildAll(); save(); }
function redo() { if (!future.length) return toast(t('nothingRedo')); history.push(JSON.stringify(state)); state = migrate(JSON.parse(future.pop())); select(null); rebuildAll(); save(); }

const keys = {};
window.addEventListener('keydown', e => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  keys[e.code] = true;
  if (walk) return;
  if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyY' || (e.code === 'KeyZ' && e.shiftKey))) { e.preventDefault(); return redo(); }
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); return undo(); }
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyD') { e.preventDefault(); return duplicateSelected(); }
  if (e.code === 'Escape') { if (photo) endPhoto(); else if ($('#planModal').classList.contains('open')) $('#planModal').classList.remove('open'); else if (placing || roomStart || wallPts.length) cancelTransient(); else select(null); updateHint(); }
  if (e.code === 'Delete' || e.code === 'Backspace') deleteSelected();
  if (e.code === 'KeyR') rotateSelected(e.shiftKey ? -15 : 45);
  const modes = { Digit1: 'select', Digit2: 'room', Digit3: 'wall', Digit4: 'door', Digit5: 'window' };
  if (modes[e.code]) setMode(modes[e.code]);
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

// ---------------------------------------------------------------- walk mode (collision + stairs)
const plc = new PointerLockControls(camera, document.body);
let walk = false, saved = null, walkLevel = 0, eyeY = 1.6;
function enterWalk() {
  if (photo) endPhoto();
  saved = { pos: camera.position.clone(), target: controls.target.clone() };
  walkLevel = state.level; eyeY = levelY(walkLevel) + 1.6;
  camera.position.set(controls.target.x, eyeY, controls.target.z);
  camera.lookAt(controls.target.x, eyeY, controls.target.z - 1);
  controls.enabled = false; walk = true; cancelTransient(); select(null);
  $('#bWalk').classList.add('active'); updateHint();
  if (isMobile) { $('#joy').hidden = false; $('#walkExit').hidden = false; } else plc.lock();
}
function exitWalk() {
  if (!walk) return; walk = false; $('#joy').hidden = true; $('#walkExit').hidden = true; joy.x = joy.y = 0;
  if (state.level !== walkLevel) { state.level = walkLevel; refreshVisibility(); syncUI(); }
  camera.position.copy(saved.pos); controls.target.copy(saved.target); controls.enabled = true; controls.update();
  $('#bWalk').classList.remove('active'); updateHint();
}
plc.addEventListener('unlock', exitWalk);
document.addEventListener('pointerlockerror', () => { exitWalk(); toast(t('pointerLock')); });

const _sph = new THREE.Sphere(new THREE.Vector3(), 0.25);
function bodyCollides(pos, level) {
  const base = levelY(level);
  for (const y of [0.5, 1.3]) {
    _sph.center.set(pos.x, base + y, pos.z);
    if (wallOBBs.some(w => w.level === level && w.obb.intersectsSphere(_sph))) return true;
    for (const [id, o] of itemObjs) {
      const it = getItem(id); if (!it || it.level !== level || CATALOG[it.type].flat || CATALOG[it.type].stairs || !o.visible) continue;
      const ob = itemOBB(o, 0.05); if (ob && ob.intersectsSphere(_sph)) return true;
    }
  }
  return false;
}
function stairsHeight(pos) {
  for (const it of state.items) {
    if (!CATALOG[it.type].stairs || (it.level !== walkLevel && it.level !== walkLevel - 1)) continue;
    const o = itemObjs.get(it.id), local = o.worldToLocal(new THREE.Vector3(pos.x, levelY(it.level), pos.z)), st = o.userData.content.userData.stairs;
    if (!st || Math.abs(local.x) > st.width / 2 || Math.abs(local.z) > st.len / 2) continue;
    const frac = THREE.MathUtils.clamp((st.len / 2 - local.z) / st.len, 0, 1);
    return { h: levelY(it.level) + frac * LEVEL_H * it.scale[1], level: frac > 0.5 ? it.level + 1 : it.level };
  }
  return null;
}
function walkStep(dt) {
  const sp = (keys.ShiftLeft || keys.ShiftRight ? 3.2 : 1.6) * dt, prev = camera.position.clone();
  if (keys.KeyW) plc.moveForward(sp); if (keys.KeyS) plc.moveForward(-sp);
  if (keys.KeyA) plc.moveRight(-sp); if (keys.KeyD) plc.moveRight(sp);
  if (joy.x || joy.y) { plc.moveForward(-joy.y * sp * 1.4); plc.moveRight(joy.x * sp * 1.4); }
  const next = camera.position.clone();
  if (bodyCollides(next, walkLevel)) {
    const tryX = new THREE.Vector3(next.x, prev.y, prev.z), tryZ = new THREE.Vector3(prev.x, prev.y, next.z);
    if (!bodyCollides(tryX, walkLevel)) camera.position.copy(tryX);
    else if (!bodyCollides(tryZ, walkLevel)) camera.position.copy(tryZ);
    else camera.position.copy(prev);
  }
  const st = stairsHeight(camera.position);
  let floorH = levelY(walkLevel);
  if (st) { floorH = st.h; if (st.level !== walkLevel && st.level < state.levels) { walkLevel = st.level; if (walkLevel > state.level) { state.level = walkLevel; refreshVisibility(); } } }
  eyeY += (floorH + 1.6 - eyeY) * Math.min(1, dt * 10);
  camera.position.y = eyeY;
}

// ---------------------------------------------------------------- photo render (path tracing)
let pt = null, photo = false, hdri = null, photoSaved = null;
async function startPhoto() {
  if (photo) return;
  if (walk) plc.unlock();
  toast(t('photoLoading'));
  try {
    const { WebGLPathTracer } = await import('three-gpu-pathtracer');
    if (!hdri) { hdri = await new RGBELoader().loadAsync(HDRI_URL); hdri.mapping = THREE.EquirectangularReflectionMapping; }
    photoSaved = { env: scene.environment, bg: scene.background, envI: scene.environmentIntensity, sel: selBox?.visible };
    sky.visible = false; preview.visible = false; labelsGroup.visible = false; if (selBox) selBox.visible = false;
    scene.environment = hdri; scene.background = hdri; scene.environmentIntensity = 0.15 + 0.85 * dayF;
    if (!pt) { pt = new WebGLPathTracer(renderer); pt.tiles.set(2, 2); pt.filterGlossyFactor = 0.5; pt.minSamples = 1; }
    pt.setScene(scene, camera);
    photo = true; document.body.classList.add('photoMode'); $('#photoBar').hidden = false;
  } catch (e) { console.error(e); toast(t('photoFail')); endPhoto(); }
}
function endPhoto() {
  if (!photoSaved) { photo = false; return; }
  photo = false; document.body.classList.remove('photoMode'); $('#photoBar').hidden = true;
  scene.environment = photoSaved.env; scene.background = photoSaved.bg; scene.environmentIntensity = photoSaved.envI;
  sky.visible = true; preview.visible = true; labelsGroup.visible = true; if (selBox) selBox.visible = true;
  photoSaved = null; applyTime(); updateHint();
}
controls.addEventListener('start', () => { if (photo) endPhoto(); });
function downloadCanvas(name) { const a = document.createElement('a'); a.download = name; a.href = canvas.toDataURL('image/png'); a.click(); toast(t('saved')); }

// ---------------------------------------------------------------- 2D floor plan
function planSVG() {
  const lv = state.level, ws = state.walls.filter(w => w.level === lv), fs = state.floors.filter(f => f.level === lv), its = state.items.filter(i => i.level === lv);
  const house = [...ws.flatMap(w => [w.a, w.b]), ...fs.flatMap(f => f.pts)], pts = house.length ? house : its.map(i => [i.x, i.z]);
  if (!pts.length) return '<svg></svg>';
  const pad = 2.5, minX = Math.min(...pts.map(p => p[0])) - pad, maxX = Math.max(...pts.map(p => p[0])) + pad, minZ = Math.min(...pts.map(p => p[1])) - pad, maxZ = Math.max(...pts.map(p => p[1])) + pad;
  const out = [], P = (x, z) => `${x.toFixed(3)},${z.toFixed(3)}`, FC = { oak: '#f1e3cf', walnut: '#e6d5c2', herringbone: '#f0e0c8', tile: '#f4f1ea', slate: '#dfe1e3', marble: '#f7f7f5', concrete: '#e8e7e4', terrazzo: '#f1eee9', carpet: '#e6e7ea' };
  for (const f of fs) {
    const [cx, cz] = centroid(f.pts);
    out.push(`<polygon points="${f.pts.map(p => P(p[0], p[1])).join(' ')}" fill="${FC[f.mat] || '#f2f2f2'}"/>`,
      `<text x="${cx}" y="${cz + 0.45}" class="area">${polyArea(f.pts).toFixed(1)} m²</text>`);
  }
  for (const it of its) {
    const o = itemObjs.get(it.id); if (!o) continue;
    const b = o.userData.localBox, w = (b.max.x - b.min.x) * it.scale[0], d = (b.max.z - b.min.z) * it.scale[2], cx = (b.max.x + b.min.x) / 2 * it.scale[0], cz = (b.max.z + b.min.z) / 2 * it.scale[2];
    const flat = CATALOG[it.type].flat;
    if (['tree', 'bush', 'planter', 'palm', 'bamboo'].includes(it.type)) { out.push(`<circle cx="${it.x}" cy="${it.z}" r="${Math.max(w, d) / 2}" class="green"/>`); continue; }
    out.push(`<g transform="translate(${it.x} ${it.z}) rotate(${-THREE.MathUtils.radToDeg(it.rot)})"><rect x="${cx - w / 2}" y="${cz - d / 2}" width="${w}" height="${d}" rx="0.04" class="${flat ? 'flat' : 'item'}"/></g>`);
    if (!flat) out.push(`<text x="${it.x}" y="${it.z + 0.07}" class="iname">${nm(CATALOG[it.type])}</text>`);
  }
  for (const w of ws) {
    const len = wallLen(w), dx = (w.b[0] - w.a[0]) / len, dz = (w.b[1] - w.a[1]) / len, nx = -dz, nz = dx, h = WALL_T / 2;
    const at = d => [w.a[0] + dx * d, w.a[1] + dz * d];
    const rect = (s, e, cls = 'wall') => { const a = at(s), b = at(e); return `<polygon class="${cls}" points="${P(a[0] + nx * h, a[1] + nz * h)} ${P(b[0] + nx * h, b[1] + nz * h)} ${P(b[0] - nx * h, b[1] - nz * h)} ${P(a[0] - nx * h, a[1] - nz * h)}"/>`; };
    let cur = -h;
    for (const o of [...w.openings].sort((p, q) => p.d - q.d)) {
      const s = o.d - o.w / 2, e = o.d + o.w / 2; out.push(rect(cur, s)); cur = e;
      if (o.type === 'window') { out.push(rect(s, e, 'win')); const a = at(s), b = at(e); out.push(`<line class="winl" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`); }
      else {
        const hg = at(s), end = at(e), leaf = [hg[0] + nx * o.w, hg[1] + nz * o.w];
        const cr = (leaf[0] - hg[0]) * (end[1] - hg[1]) - (leaf[1] - hg[1]) * (end[0] - hg[0]);
        out.push(`<line class="door" x1="${hg[0]}" y1="${hg[1]}" x2="${leaf[0]}" y2="${leaf[1]}"/><path class="arc" d="M${P(leaf[0], leaf[1])} A${o.w} ${o.w} 0 0 ${cr > 0 ? 1 : 0} ${P(end[0], end[1])}"/>`);
      }
    }
    out.push(rect(cur, len + h));
    const m = at(len / 2), off = 0.42;
    let ang = THREE.MathUtils.radToDeg(Math.atan2(dz, dx)); if (ang > 90 || ang < -90) ang += 180;
    out.push(`<text class="dimt" transform="translate(${m[0] + nx * off} ${m[1] + nz * off + 0.06}) rotate(${ang})">${len.toFixed(2)} m</text>`);
  }
  const sbx = minX + 0.5, sby = maxZ - 0.5;
  out.push(`<line class="scale" x1="${sbx}" y1="${sby}" x2="${sbx + 1}" y2="${sby}"/><text x="${sbx + 0.5}" y="${sby - 0.15}" class="iname">1 m</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minZ} ${maxX - minX} ${maxZ - minZ}">
    <style>.wall{fill:#1d1d1f}.win{fill:#fff;stroke:#1d1d1f;stroke-width:.02}.winl{stroke:#4a90c2;stroke-width:.03}.door{stroke:#1d1d1f;stroke-width:.03}.arc{fill:none;stroke:#1d1d1f;stroke-width:.015;stroke-dasharray:.06 .04}
    .item{fill:#fff;stroke:#555;stroke-width:.02}.flat{fill:rgba(0,0,0,.05);stroke:#aaa;stroke-width:.015}.green{fill:rgba(110,160,90,.25);stroke:#7aa36a;stroke-width:.02}.iname{font:400 .2px Outfit,sans-serif;fill:#333;text-anchor:middle}
    .area{font:600 .28px Outfit,sans-serif;fill:#8a6a3c;text-anchor:middle}.dimt{font:500 .24px Outfit,sans-serif;fill:#c06a1e;text-anchor:middle}.scale{stroke:#1d1d1f;stroke-width:.05}</style>${out.join('')}</svg>`;
}
function openPlan() {
  const lvName = state.level ? `${t('upper')} ${state.level + 1}` : t('ground');
  $('#planBody').innerHTML = planSVG(); $('#planTitle').textContent = `${t('planTitle')} — ${lvName}`;
  $('#planModal').classList.add('open');
}

// ---------------------------------------------------------------- UI
const toastEl = $('#toast'); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 1900); }
onPending(n => { const el = $('#assets'); el.hidden = n === 0; el.textContent = t('loadingAssets')(n); });

function renderCatalog() {
  const el = $('#catalog'); el.innerHTML = '';
  const cats = {};
  for (const [k, c] of Object.entries(CATALOG)) (cats[c.cat] ||= []).push([k, c]);
  for (const [cat, list] of Object.entries(cats)) {
    const h = document.createElement('div'); h.className = 'catHead'; h.textContent = t('cats.' + cat); el.appendChild(h);
    const grid = document.createElement('div'); grid.className = 'catGrid';
    for (const [k, c] of list) { const b = document.createElement('button'); b.className = 'cat'; b.innerHTML = `<span class="ic">${c.icon}</span>${nm(c)}`; b.onclick = () => startPlacing(k); grid.appendChild(b); }
    el.appendChild(grid);
  }
}
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));

function renderLevels() { renderLevelsInto($('#levels')); renderLevelsInto($('#mLevels')); }
function renderLevelsInto(el) {
  el.innerHTML = '';
  for (let l = 0; l < state.levels; l++) {
    const b = document.createElement('button'); b.className = 'lvl' + (l === state.level ? ' active' : '');
    b.textContent = l ? `${t('upper')} ${l + 1}` : t('ground'); b.onclick = () => setLevel(l); el.appendChild(b);
  }
  if (state.levels < MAX_LEVELS) { const b = document.createElement('button'); b.className = 'lvl add'; b.textContent = t('addLevel'); b.onclick = () => { snapshot(); state.levels++; setLevel(state.levels - 1); save(); }; el.appendChild(b); }
}
function setLevel(l) {
  state.level = l; cancelTransient(); select(null);
  rebuildWalls(); rebuildFloors(); refreshVisibility(); renderLevels(); save();
  const dy = levelY(l) - controls.target.y; controls.target.y += dy; camera.position.y += dy;
}

const pct = v => Math.round(v * 100);
function updatePanel() {
  const el = $('#props');
  if (!selected) { el.innerHTML = `<p class="muted">${t('nothing')}</p>`; return; }
  if (selected.kind === 'item') {
    const it = getItem(selected.id), c = CATALOG[it.type], o = itemObjs.get(it.id), deg = Math.round(((THREE.MathUtils.radToDeg(it.rot) % 360) + 360) % 360);
    const sz = o.userData.localBox.getSize(new THREE.Vector3()), usingModel = c.ph && state.models && it.model !== false;
    const dim = (k, i, base) => `<label><span class="k">${t(k)}</span><input type="range" min="0.4" max="2.5" step="0.05" value="${it.scale[i]}" data-s="${i}"><span class="val" data-sv="${i}">${(base * it.scale[i]).toFixed(2)} m</span></label>`;
    el.innerHTML = `<div class="prop-title">${c.icon} ${nm(c)}</div>
      ${c.ph ? `<label><input type="checkbox" id="pModel" ${usingModel ? 'checked' : ''} ${state.models ? '' : 'disabled'}> ${t('useModel')}</label>` : ''}
      ${usingModel ? '' : `<label><span class="k">${t('color')}</span><input type="color" id="pColor" value="${it.color}"></label>`}
      <label><span class="k">${t('rotate')}</span><input type="range" id="pRot" min="0" max="355" step="5" value="${deg}"><span class="val">${deg}°</span></label>
      ${dim('width', 0, sz.x)}${dim('depth', 2, sz.z)}${dim('height', 1, sz.y)}
      ${c.ceiling ? '' : `<label><span class="k">${t('elevation')}</span><input type="range" id="pElev" min="0" max="2.4" step="0.01" value="${it.elev || 0}"><span class="val">${(it.elev || 0).toFixed(2)} m</span></label>`}
      <div class="row"><button id="pL">⟲ 45°</button><button id="pR">⟳ 45°</button><button id="pRs">${t('resetSize')}</button></div>
      <div class="row"><button id="pDup">⧉ ${t('duplicate')}</button><button id="pDel" class="danger">✕ ${t('del')}</button></div>`;
    let editing = false; const begin = () => { if (!editing) { snapshot(); editing = true; } }, end = () => { editing = false; save(); };
    if ($('#pColor')) { $('#pColor').oninput = e => { begin(); it.color = e.target.value; rebuildItem(it); }; $('#pColor').onchange = end; }
    if ($('#pModel')) $('#pModel').onchange = e => { snapshot(); it.model = e.target.checked; rebuildItem(it); updatePanel(); save(); };
    $('#pRot').oninput = e => { begin(); it.rot = THREE.MathUtils.degToRad(+e.target.value); o.rotation.y = it.rot; selBox?.update(); e.target.nextElementSibling.textContent = e.target.value + '°'; };
    $('#pRot').onchange = end;
    el.querySelectorAll('[data-s]').forEach(inp => {
      const i = +inp.dataset.s, base = [sz.x, sz.y, sz.z][i];
      inp.oninput = () => { begin(); it.scale[i] = +inp.value; o.scale.fromArray(it.scale); selBox?.update(); el.querySelector(`[data-sv="${i}"]`).textContent = (base * it.scale[i]).toFixed(2) + ' m'; };
      inp.onchange = end;
    });
    if ($('#pElev')) { $('#pElev').oninput = e => { begin(); it.elev = +e.target.value; o.position.y = levelY(it.level) + FLOOR_Y + it.elev; selBox?.update(); e.target.nextElementSibling.textContent = it.elev.toFixed(2) + ' m'; }; $('#pElev').onchange = end; }
    $('#pRs').onclick = () => { snapshot(); it.scale = [1, 1, 1]; o.scale.set(1, 1, 1); selBox?.update(); updatePanel(); save(); };
    $('#pL').onclick = () => rotateSelected(-45); $('#pR').onclick = () => rotateSelected(45);
    $('#pDup').onclick = duplicateSelected; $('#pDel').onclick = deleteSelected;
  } else if (selected.kind === 'wall') {
    const w = getWall(selected.id), len = wallLen(w), fin = w.finish || '';
    el.innerHTML = `<div class="prop-title">🧱 ${t('wallTitle')}</div><p class="muted">${t('length')}: ${len.toFixed(2)} m · ${t('height')}: ${WALL_H} m</p>
      <label><span class="k">${t('finish')}</span><select id="pFin"><option value="">— ${t('wallColor')} —</option>${Object.entries(WALL_FINISHES).map(([k, v]) => `<option value="${k}" ${k === fin ? 'selected' : ''}>${nm(v)}</option>`).join('')}</select></label>
      <label><span class="k">${t('color')}</span><input type="color" id="pWColor" value="${w.color || state.wallColor}"></label>
      <div style="margin-top:8px">${w.openings.map(o => `<div class="op"><div class="opHead"><span>${o.type === 'door' ? '🚪 ' + t('door') : '🪟 ' + t('window')}</span><button data-op="${o.id}" class="danger">✕</button></div>
        <label><span class="k">${t('position')}</span><input type="range" min="${(o.w / 2 + 0.1).toFixed(2)}" max="${(len - o.w / 2 - 0.1).toFixed(2)}" step="0.05" value="${o.d}" data-od="${o.id}"></label>
        <label><span class="k">${t('width')}</span><input type="range" min="0.6" max="${Math.min(3, len - 0.3).toFixed(2)}" step="0.05" value="${o.w}" data-ow="${o.id}"><span class="val">${o.w.toFixed(2)} m</span></label></div>`).join('') || `<p class="muted">${t('noOpenings')}</p>`}</div>
      <div class="row"><button id="pDel" class="danger">✕ ${t('deleteWall')}</button></div>`;
    let editing = false; const begin = () => { if (!editing) { snapshot(); editing = true; } }, end = () => { editing = false; save(); };
    const fits = (o, d, wd) => d - wd / 2 >= 0.05 && d + wd / 2 <= len - 0.05 && !w.openings.some(p => p !== o && Math.abs(p.d - d) < (p.w + wd) / 2 + 0.02);
    el.querySelectorAll('[data-od]').forEach(inp => { const o = w.openings.find(x => x.id === inp.dataset.od); inp.oninput = () => { if (!fits(o, +inp.value, o.w)) { inp.value = o.d; return; } begin(); o.d = +inp.value; rebuildWalls(); updateSelBox(); }; inp.onchange = end; });
    el.querySelectorAll('[data-ow]').forEach(inp => { const o = w.openings.find(x => x.id === inp.dataset.ow); inp.oninput = () => { if (!fits(o, o.d, +inp.value)) { inp.value = o.w; return; } begin(); o.w = +inp.value; inp.nextElementSibling.textContent = o.w.toFixed(2) + ' m'; rebuildWalls(); updateSelBox(); }; inp.onchange = end; });
    el.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { snapshot(); w.openings = w.openings.filter(o => o.id !== b.dataset.op); rebuildWalls(); updateSelBox(); updatePanel(); save(); });
    $('#pFin').onchange = e => { snapshot(); w.finish = e.target.value || undefined; rebuildWalls(); updateSelBox(); save(); };
    $('#pWColor').onchange = e => { snapshot(); w.color = e.target.value; rebuildWalls(); updateSelBox(); save(); };
    $('#pDel').onclick = deleteSelected;
  } else if (selected.kind === 'floor') {
    const f = getFloor(selected.id);
    el.innerHTML = `<div class="prop-title">🟫 ${t('floorTitle')}</div><p class="muted">${polyArea(f.pts).toFixed(1)} m²</p>
      <label><span class="k">${t('material')}</span><select id="pMat">${Object.entries(FLOORS).map(([k, v]) => `<option value="${k}" ${k === f.mat ? 'selected' : ''}>${nm(v)}</option>`).join('')}</select></label>
      <div class="row"><button id="pAll">${t('applyAll')}</button><button id="pDel" class="danger">✕ ${t('del')}</button></div>`;
    $('#pMat').onchange = e => { snapshot(); f.mat = e.target.value; rebuildFloors(); updateSelBox(); save(); };
    $('#pAll').onclick = () => { snapshot(); state.floors.forEach(x => { if (x.level === f.level) x.mat = f.mat; }); rebuildFloors(); updateSelBox(); save(); toast(t('applied')); };
    $('#pDel').onclick = deleteSelected;
  }
}

const WALL_COLORS = ['#ece6dc', '#f7f5f0', '#d9cbb6', '#b9c4b0', '#a9bcc9', '#e2c4b3', '#8c8f94', '#3f4a52'];
const swEl = $('#wallSw');
function setWallColor(c) { snapshot(); state.wallColor = c; rebuildWalls(); updateSelBox(); syncUI(); save(); }
for (const c of WALL_COLORS) { const s = document.createElement('div'); s.className = 'sw'; s.style.background = c; s.dataset.c = c; s.onclick = () => setWallColor(c); swEl.appendChild(s); }
$('#wallColor').onchange = e => setWallColor(e.target.value);
$('#time').oninput = e => { state.time = +e.target.value; applyTime(); };
$('#time').onchange = save;
const toggle = (id, key, fn) => { $(id).onchange = e => { state[key] = e.target.checked; fn(); save(); }; };
toggle('#cut', 'cutaway', () => { rebuildWalls(); updateSelBox(); });
toggle('#hq', 'hq', () => {});
toggle('#roof', 'roof', refreshVisibility);
toggle('#dims', 'dims', () => { updateDims(); rebuildFloors(); updateSelBox(); });
toggle('#models', 'models', () => { rebuildItems(); updateSelBox(); updatePanel(); });
toggle('#pbr', 'pbr', () => { rebuildAll(); });
$('#roofStyle').onchange = e => { snapshot(); state.roofStyle = e.target.value; rebuildFloors(); buildRoof(); refreshVisibility(); save(); };
$('#roofShape').onchange = e => { snapshot(); state.roofShape = e.target.value; state.roofPitch = ROOF_SHAPES[state.roofShape].pitch || state.roofPitch; syncUI(); buildRoof(); refreshVisibility(); save(); };
$('#roofPitch').oninput = e => { state.roofPitch = +e.target.value; $('#roofPitchV').textContent = state.roofPitch + '°'; buildRoof(); refreshVisibility(); };
$('#roofPitch').onchange = () => save();

function syncUI() {
  swEl.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', s.dataset.c === state.wallColor));
  $('#wallColor').value = state.wallColor; $('#time').value = state.time;
  for (const [id, k] of [['#cut', 'cutaway'], ['#hq', 'hq'], ['#roof', 'roof'], ['#dims', 'dims'], ['#models', 'models'], ['#pbr', 'pbr']]) $(id).checked = state[k];
  $('#roofStyle').innerHTML = Object.entries(ROOFS).map(([k, v]) => `<option value="${k}" ${k === state.roofStyle ? 'selected' : ''}>${nm(v)}</option>`).join('');
  $('#roofShape').innerHTML = Object.entries(ROOF_SHAPES).map(([k, v]) => `<option value="${k}" ${k === state.roofShape ? 'selected' : ''}>${nm(v)}</option>`).join('');
  const pitched = ['gable', 'hip', 'steep', 'shed'].includes(state.roofShape);
  $('#roofPitchRow').hidden = !pitched; $('#roofPitch').value = state.roofPitch; $('#roofPitchV').textContent = state.roofPitch + '°';
  $('#bLang').textContent = isMobile ? (lang === 'en' ? 'EN' : 'FIL') : (lang === 'en' ? 'EN · Filipino' : 'Filipino · EN');
  $('#bView').innerHTML = topView ? `🧊 <span class="lbl">${t('view3d')}</span>` : `🧭 <span class="lbl">${t('topView')}</span>`;
  renderLevels();
}
function refreshLanguage() { applyStatic(); if ($('#styleModal').classList.contains('open')) renderStyles(); renderCatalog(); syncUI(); updatePanel(); updateHint(); updateEstimate(); renderProjects(); updateFab(); if (document.body.classList.contains('showSheet')) renderMobileCatalog(); }

let topView = false;
$('#bView').onclick = () => {
  topView = !topView; const tg = controls.target;
  if (topView) camera.position.set(tg.x, tg.y + 24, tg.z + 0.01); else camera.position.set(tg.x + 12, tg.y + 13, tg.z + 16);
  syncUI();
};
$('#bWalk').onclick = () => walk ? (isMobile ? exitWalk() : plc.unlock()) : enterWalk();
$('#bRedo').onclick = redo;
$('#bUndo').onclick = undo;
$('#bPhoto').onclick = () => photo ? endPhoto() : startPhoto();
$('#bPlan').onclick = openPlan;
$('#bShot').onclick = () => { render(); downloadCanvas('bahay3d.png'); };
$('#photoSave').onclick = () => downloadCanvas('bahay3d-photo.png');
$('#photoClose').onclick = endPhoto;
$('#planClose').onclick = () => $('#planModal').classList.remove('open');
$('#planPrint').onclick = () => window.print();
$('#bLang').onclick = () => { setLang(lang === 'en' ? 'fil' : 'en'); refreshLanguage(); };
$('#bMenuR').onclick = () => { const open = !document.body.classList.contains('showRight'); closeSheets(); if (open) document.body.classList.add('showRight'); };
$('#bExport').onclick = () => {
  const a = document.createElement('a'); a.download = 'bahay3d-design.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' })); a.click();
};
$('#bImport').onclick = () => $('#fileIn').click();
$('#fileIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const s = JSON.parse(await f.text()); if (!s.walls) throw 0; snapshot(); state = migrate(s); select(null); rebuildAll(); save(); toast(t('opened')); }
  catch { toast(t('badFile')); }
  e.target.value = '';
};
$('#bSample').onclick = () => { snapshot(); state = sampleHouse(); select(null); rebuildAll(); save(); };
$('#bNew').onclick = () => {
  if (!confirm(t('confirmNew'))) return;
  snapshot(); state = { ...state, walls: [], floors: [], items: [], level: 0, levels: 1 }; select(null); rebuildAll(); save();
};

// ---------------------------------------------------------------- loop
const clock = new THREE.Clock();
function render() {
  if (gtao) gtao.enabled = state.hq;
  bloom.enabled = nightF > 0.05; bloom.strength = 0.15 + 0.45 * nightF;
  composer.render();
  labelRenderer.render(scene, camera);
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (photo && pt) {
    pt.renderSample();
    $('#hint').innerHTML = t('hint.photo')(Math.floor(pt.samples));
    return;
  }
  if (walk) walkStep(dt); else controls.update();
  updateNightLights();
  render();
}

// ---------------------------------------------------------------- mobile: touch walk (joystick + look)
const joy = { x: 0, y: 0, id: null };
const joyEl = $('#joy'), knob = $('#joyKnob');
joyEl.addEventListener('pointerdown', e => { joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); moveJoy(e); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) moveJoy(e); });
joyEl.addEventListener('pointerup', () => { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; });
function moveJoy(e) {
  const r = joyEl.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - r.left - R, dy = e.clientY - r.top - R; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
  joy.x = dx / R; joy.y = dy / R; knob.style.transform = `translate(${dx}px, ${dy}px)`;
}
const look = { id: null, x: 0, y: 0 }, eul = new THREE.Euler(0, 0, 0, 'YXZ');
canvas.addEventListener('pointerdown', e => { if (walk && isMobile) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; } });
canvas.addEventListener('pointermove', e => {
  if (!walk || e.pointerId !== look.id) return;
  eul.setFromQuaternion(camera.quaternion); eul.y -= (e.clientX - look.x) * 0.005; eul.x = THREE.MathUtils.clamp(eul.x - (e.clientY - look.y) * 0.005, -1.4, 1.4);
  camera.quaternion.setFromEuler(eul); look.x = e.clientX; look.y = e.clientY;
});
canvas.addEventListener('pointerup', e => { if (e.pointerId === look.id) look.id = null; });
$('#walkExit').onclick = exitWalk;

// ---------------------------------------------------------------- mobile: catalog sheet + action buttons
let mCat = 'living';
function renderMobileCatalog() {
  const cats = [...new Set(Object.values(CATALOG).map(c => c.cat))];
  $('#mCats').innerHTML = cats.map(c => `<button class="chip ${c === mCat ? 'active' : ''}" data-c="${c}">${t('cats.' + c)}</button>`).join('');
  $('#mCats').querySelectorAll('[data-c]').forEach(b => b.onclick = () => { mCat = b.dataset.c; renderMobileCatalog(); });
  $('#mItems').innerHTML = Object.entries(CATALOG).filter(([, c]) => c.cat === mCat).map(([k, c]) => `<button class="cat" data-k="${k}"><span class="ic">${c.icon}</span>${nm(c)}</button>`).join('');
  $('#mItems').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { closeSheets(); startPlacing(b.dataset.k); });
}
function closeSheets() { document.body.classList.remove('showSheet', 'showRight', 'showLeft'); }
$('#mFurn').onclick = () => { const open = !document.body.classList.contains('showSheet'); closeSheets(); if (open) { renderMobileCatalog(); document.body.classList.add('showSheet'); } };
$('#sheetBackdrop').onclick = closeSheets;
function updateFab() {
  const f = $('#fab'); f.hidden = !(isMobile && selected && !walk);
  if (f.hidden) return;
  const isItem = selected.kind === 'item';
  f.innerHTML = (isItem ? `<button data-a="l">⟲</button><button data-a="r">⟳</button><button data-a="d">⧉</button>` : '') + `<button data-a="x" class="danger">🗑</button><button data-a="i">⚙ ${t('details')}</button>`;
  f.querySelectorAll('[data-a]').forEach(b => b.onclick = () => ({ l: () => rotateSelected(-45), r: () => rotateSelected(45), d: duplicateSelected, x: deleteSelected, i: () => { closeSheets(); document.body.classList.add('showRight'); $('#right').scrollTop = 0; } })[b.dataset.a]());
}

// ---------------------------------------------------------------- cost estimate
function updateEstimate() {
  const area = state.floors.reduce((s, f) => s + polyArea(f.pts), 0), cost = area * (state.costRate || 0);
  const peso = n => '₱' + Math.round(n).toLocaleString('en-PH');
  $('#estimate').innerHTML = `<div class="estRow"><span>${t('totalArea')}</span><b>${area.toFixed(1)} m²</b></div>
    <label><span class="k">${t('rate')}</span><input type="number" id="costRate" min="0" step="1000" value="${state.costRate}"></label>
    <div class="estRow big"><span>${t('estCost')}</span><b>${peso(cost)}</b></div>
    <div class="estRow"><span>${t('itemsCount')}</span><b>${state.items.length}</b></div>
    <p class="muted" style="font-size:11.5px;margin-top:6px">${t('estNote')}</p>`;
  $('#costRate').onchange = e => { state.costRate = Math.max(0, +e.target.value || 0); updateEstimate(); save(); };
}

// ---------------------------------------------------------------- saved designs
const PKEY = 'bahay3d-projects';
const loadProjects = () => { try { return JSON.parse(localStorage.getItem(PKEY)) || []; } catch { return []; } };
function renderProjects() {
  const list = loadProjects(), el = $('#projects');
  el.innerHTML = list.length ? list.map(p => `<div class="proj"><img src="${p.thumb}" alt=""><div><b>${p.name.replace(/</g, '&lt;')}</b><span>${new Date(p.date).toLocaleDateString()}</span></div>
    <button data-load="${p.id}">${t('load')}</button><button data-del="${p.id}" class="danger">✕</button></div>`).join('') : `<p class="muted">${t('noDesigns')}</p>`;
  el.querySelectorAll('[data-load]').forEach(b => b.onclick = () => { const p = loadProjects().find(x => x.id === b.dataset.load); if (!p) return; snapshot(); state = migrate(p.state); select(null); rebuildAll(); save(); toast(t('opened')); closeSheets(); });
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (!confirm(t('deleteConfirm'))) return; localStorage.setItem(PKEY, JSON.stringify(loadProjects().filter(x => x.id !== b.dataset.del))); renderProjects(); });
}
$('#bSaveAs').onclick = () => {
  const name = prompt(t('namePrompt'), t('defaultName')); if (!name) return;
  render(); const c = document.createElement('canvas'); c.width = 160; c.height = 100;
  const g = c.getContext('2d'), sw = canvas.width, sh = canvas.height, s = Math.max(160 / sw, 100 / sh);
  g.drawImage(canvas, (160 - sw * s) / 2, (100 - sh * s) / 2, sw * s, sh * s);
  const list = loadProjects(); list.unshift({ id: uid(), name, date: Date.now(), thumb: c.toDataURL('image/jpeg', 0.7), state: JSON.parse(JSON.stringify(state)) });
  try { localStorage.setItem(PKEY, JSON.stringify(list)); toast(t('designSaved')); } catch { toast('Storage full'); }
  renderProjects();
};

// ---------------------------------------------------------------- house style gallery
let styleGroup = 'all';
function frameHouse() {
  const b = new THREE.Box3(); for (const w of state.walls) { b.expandByPoint(new THREE.Vector3(w.a[0], levelY(w.level), w.a[1])); b.expandByPoint(new THREE.Vector3(w.b[0], levelY(w.level) + WALL_H, w.b[1])); }
  if (b.isEmpty()) return;
  const c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length();
  controls.target.set(c.x, 0, c.z);
  const k = isMobile ? 1.55 : 1.05; camera.position.set(c.x + r * 0.62 * k, r * 0.62 * k + 3, c.z + r * 0.95 * k); controls.update();
}
function renderStyles() {
  const groups = [{ id: 'all', en: 'All styles', fil: 'Lahat' }, ...STYLE_GROUPS];
  $('#styleTabs').innerHTML = groups.map(g => `<button class="chip ${g.id === styleGroup ? 'active' : ''}" data-g="${g.id}">${nm(g)}</button>`).join('');
  $('#styleTabs').querySelectorAll('button').forEach(b => b.onclick = () => { styleGroup = b.dataset.g; renderStyles(); });
  const list = STYLES.filter(s => styleGroup === 'all' || s.g === styleGroup), other = lang === 'en' ? 'fil' : 'en';
  const roofCol = { grey: '#55585c', clay: '#a2513a', slate: '#3d4148', spanish: '#b4583a', redslate: '#7a3b31', metal: '#7d8288', thatch: '#b08a52', wood: '#6b4a32', flat: '#9d9b97' };
  const finCol = { brick: '#9a4a33', stone: '#a39a8c', fieldstone: '#8d867b', wood: '#8a5f3c', log: '#6e4a2e', bamboo: '#c9a865', concrete: '#a8a7a3', halftimber: '#efe9dc', sandstone: '#d9c9a8' };
  $('#styleGrid').innerHTML = list.map(s => {
    const area = s.w * s.d * s.floors, c1 = finCol[s.fin[0]] || s.col[0], c2 = finCol[s.fin[s.fin.length - 1]] || s.col[s.col.length - 1];
    return `<button class="styleCard${state.styleId === s.id ? ' cur' : ''}" data-id="${s.id}">
      <div class="sPrev" style="--r:${roofCol[s.rmat] || '#555'};--a:${c1};--b:${c2}"><span class="roofShape ${s.roof}"></span><span class="sIcon">${s.icon}</span></div>
      <b>${s[lang] || s.en}</b><i>${s[other]}</i>
      <p>${lang === 'en' ? s.den : s.dfil}</p>
      <small>${s.floors + (s.stilts ? 1 : 0)} ${t('storeys')} · ~${Math.round(area)} m² · ${nm(ROOF_SHAPES[s.roof])}</small></button>`;
  }).join('');
  $('#styleGrid').querySelectorAll('.styleCard').forEach(b => b.onclick = () => applyStyle(b.dataset.id));
}
function applyStyle(id) {
  const S = STYLES.find(s => s.id === id); if (!S) return;
  snapshot();
  const keep = { time: state.time, hq: state.hq, models: state.models, pbr: state.pbr, dims: state.dims, costRate: state.costRate };
  state = migrate({ ...makeHouse(S, uid, DEFAULTS), ...keep });
  select(null); rebuildAll(); save(); frameHouse(); closeStyles();
  toast(`${S.icon} ${S[lang] || S.en} — ${t('styleLoaded')}`);
}
function openStyles() { closeSheets?.(); renderStyles(); $('#styleModal').classList.add('open'); }
function closeStyles() { $('#styleModal').classList.remove('open'); }
$('#bStyles').onclick = openStyles; $('#bStyles2').onclick = openStyles; $('#styleClose').onclick = closeStyles;
$('#styleModal').onclick = e => { if (e.target.id === 'styleModal') closeStyles(); };

// ---------------------------------------------------------------- installable app (PWA) + automatic "Add to Home Screen"
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const A2HS_KEY = 'bahay3d-a2hs';
const a2hsSnoozed = () => Date.now() < +(localStorage.getItem(A2HS_KEY) || 0);
function showInstallBar(mode) {
  if (standalone()) return;
  const bar = $('#installBar');
  $('#ibTitle').textContent = t('a2hsTitle');
  $('#ibText').innerHTML = mode === 'prompt' ? t('a2hsText') : isIOS ? t('a2hsIOS') : t('a2hsOther');
  $('#ibAdd').hidden = mode !== 'prompt';
  $('#ibAdd').textContent = t('a2hsAdd');
  bar.hidden = false; requestAnimationFrame(() => bar.classList.add('show'));
}
function hideInstallBar(snoozeDays = 0) {
  const bar = $('#installBar'); bar.classList.remove('show'); setTimeout(() => { bar.hidden = true; }, 300);
  if (snoozeDays) localStorage.setItem(A2HS_KEY, Date.now() + snoozeDays * 864e5);
}
async function doInstall() {
  if (!installEvt) { showInstallBar('help'); return; }
  installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null;
  hideInstallBar(r.outcome === 'accepted' ? 0 : 3);
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e; $('#bInstall').hidden = false;
  if (!a2hsSnoozed()) setTimeout(() => installEvt && showInstallBar('prompt'), 2500);
});
window.addEventListener('appinstalled', () => { installEvt = null; $('#bInstall').hidden = true; hideInstallBar(); toast(t('a2hsDone')); });
$('#bInstall').onclick = doInstall; $('#ibAdd').onclick = doInstall; $('#ibClose').onclick = () => hideInstallBar(3);
if (!standalone()) {
  // phones: show the button always; iPhone/iPad (no install prompt) and other browsers get step-by-step help
  if (isMobile || isIOS) $('#bInstall').hidden = false;
  if (!a2hsSnoozed() && (isIOS || isMobile)) setTimeout(() => { if (!installEvt && $('#installBar').hidden) showInstallBar('help'); }, isIOS ? 3500 : 7000);
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---------------------------------------------------------------- boot
state = loadState();
if (isMobile) camera.position.set(13, 22, 26);
applyStatic();
renderCatalog();
resize();
rebuildAll();
setMode('select');
$('#loading').remove();
renderProjects();
loop();
new RGBELoader().loadAsync(HDRI_URL).then(h => {
  h.mapping = THREE.EquirectangularReflectionMapping; hdri = h;
  const env = pmrem.fromEquirectangular(h).texture;
  if (photoSaved) photoSaved.env = env; else scene.environment = env;
}).catch(e => console.warn('HDRI failed', e));
if (!localStorage.getItem('bahay3d') && !localStorage.getItem('bahay3d-seenStyles')) { localStorage.setItem('bahay3d-seenStyles', '1'); setTimeout(openStyles, 1200); }
window.__bahay = { state: () => state, pt: () => pt, bodyCollides, hitsWall, setLevel, endPhoto, getWalkLevel: () => walkLevel, setWalk: (l) => { walkLevel = l; }, stairsHeight, scene, renderer, camera, controls, itemObjs, CATALOG };
window.__bahay.applyStyle = applyStyle; window.__bahay.STYLES = STYLES; window.__bahay.showInstallBar = showInstallBar;
