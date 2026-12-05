// Furniture catalog: procedural models (always available) + optional Poly Haven CC0 models.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rnd, hexVar, shade, mat, matWood, matFabric, matMetal, matPlain, matCeramic, matLeaf, matWater, matGlass, fabricTex, emissiveMats, surfaceMaterial, OUTDOOR, FLOORS } from './assets.js';

export const WALL_H = 2.7, SLAB = 0.2, LEVEL_H = WALL_H + SLAB, WALL_T = 0.15, FLOOR_Y = 0.02;

// ---------------------------------------------------------------- helpers
export function B(w, h, d, m, x, y, z, r = 0.015) {
  const rr = Math.min(r, w * 0.45, h * 0.45, d * 0.45);
  const geo = rr > 0.002 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d);
  const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; return me;
}
export function C(rt, rb, h, m, x, y, z, seg = 24) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.position.set(x, y, z); me.castShadow = me.receiveShadow = true; return me;
}
const grp = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => g.add(k)); return g; };
const legs4 = (m, w, d, h, r = 0.02) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => C(r, r * 0.8, h, m, a * w, h / 2, b * d, 12));
function pointLight(y, base, color = '#ffcf9a') { const l = new THREE.PointLight(color, 0, 0, 2); l.position.y = y; l.userData.base = base; return l; }
function glowMat(c) { return mat('glow' + c, () => { const m = new THREE.MeshStandardMaterial({ color: c, map: fabricTex, roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffc988', emissiveIntensity: 0 }); emissiveMats.add(m); return m; }); }

// ---------------------------------------------------------------- procedural builders
function buildSofa(c, width = 2.1) {
  const f = matFabric(c), leg = matWood('#3b2a1e'), hw = width / 2;
  const g = grp(B(width, 0.32, 0.92, f, 0, 0.28, 0, 0.04), B(width, 0.52, 0.22, f, 0, 0.64, -0.35, 0.08),
    B(0.2, 0.56, 0.92, f, -hw + 0.1, 0.42, 0, 0.07), B(0.2, 0.56, 0.92, f, hw - 0.1, 0.42, 0, 0.07), legs4(leg, hw - 0.12, 0.38, 0.12, 0.025));
  const n = width > 1.2 ? 2 : 1, cw = (width - 0.4) / n;
  for (let i = 0; i < n; i++) {
    const x = -hw + 0.2 + cw * (i + 0.5);
    g.add(B(cw - 0.02, 0.17, 0.7, f, x, 0.52, 0.08, 0.07));
    const back = B(cw - 0.02, 0.44, 0.16, f, x, 0.76, -0.19, 0.07); back.rotation.x = -0.12; g.add(back);
  }
  return g;
}
function buildBed(c) {
  const wood = matWood('#5e412c'), white = matFabric('#f4f1ea');
  const g = grp(B(1.7, 0.28, 2.15, wood, 0, 0.24, 0, 0.02), legs4(wood, 0.78, 1.0, 0.1, 0.03), B(1.6, 0.24, 2.0, white, 0, 0.5, 0.02, 0.08),
    B(1.66, 0.07, 1.45, matFabric(c), 0, 0.64, 0.3, 0.03), B(1.66, 0.09, 0.22, white, 0, 0.66, -0.45, 0.04), B(1.8, 1.1, 0.1, matFabric(shade(c, 0.55)), 0, 0.65, -1.1, 0.04));
  for (const s of [-1, 1]) { const p = B(0.62, 0.14, 0.38, white, s * 0.38, 0.7, -0.78, 0.07); p.rotation.x = -0.3; g.add(p); }
  return g;
}
function buildDining(c) {
  const w = matWood(c);
  return grp(B(1.6, 0.05, 0.9, w, 0, 0.75, 0, 0.012), [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.07, 0.72, 0.07, w, a * 0.7, 0.36, b * 0.36, 0.01)));
}
function buildChair(c) {
  const w = matWood('#6b4a32');
  return grp(B(0.46, 0.05, 0.46, w, 0, 0.45, 0, 0.01), B(0.42, 0.05, 0.42, matFabric(c), 0, 0.5, 0.01, 0.02), B(0.46, 0.46, 0.04, w, 0, 0.72, -0.21, 0.01),
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.04, 0.44, 0.04, w, a * 0.2, 0.22, b * 0.2, 0.005)));
}
function buildCoffee(c) {
  const w = matWood(c), m = matMetal('#2b2b2b', 0.4);
  return grp(B(1.1, 0.04, 0.6, w, 0, 0.42, 0, 0.012), B(1.0, 0.02, 0.5, w, 0, 0.12, 0, 0.005), legs4(m, 0.5, 0.25, 0.42, 0.015));
}
function buildSideTable(c) { const w = matWood(c); return grp(C(0.25, 0.25, 0.03, w, 0, 0.55, 0, 32), C(0.02, 0.02, 0.54, matMetal('#222', .4), 0, 0.27, 0, 10), C(0.16, 0.18, 0.02, matMetal('#222', .4), 0, 0.01, 0, 24)); }
function buildTV(c) {
  const w = matWood(c), blk = matPlain('#121212', 0.35);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.78), mat('screen', () => new THREE.MeshPhysicalMaterial({ color: '#06080c', roughness: 0.08, clearcoat: 1 })));
  screen.position.set(0, 1.07, -0.024);
  return grp(B(1.8, 0.42, 0.42, w, 0, 0.29, 0, 0.012), legs4(matMetal('#222', .4), 0.82, 0.16, 0.08, 0.015),
    B(0.88, 0.36, 0.01, matWood(shade(c, 0.8)), -0.45, 0.29, 0.211, 0.003), B(0.88, 0.36, 0.01, matWood(shade(c, 0.8)), 0.45, 0.29, 0.211, 0.003),
    B(1.45, 0.83, 0.04, blk, 0, 1.07, -0.05, 0.006), screen, B(0.05, 0.16, 0.03, blk, 0, 0.58, -0.05, 0), B(0.32, 0.015, 0.18, blk, 0, 0.51, -0.05, 0));
}
function buildShelf(c) {
  const w = matWood(c), g = grp(B(0.03, 1.9, 0.35, w, -0.5, 0.95, 0, 0), B(0.03, 1.9, 0.35, w, 0.5, 0.95, 0, 0), B(1.0, 1.9, 0.02, w, 0, 0.95, -0.165, 0));
  const cols = ['#7b2d26', '#1f3b57', '#c9a25a', '#2f5d48', '#d8d2c4', '#3c3c3c', '#a0522d', '#5d4e7a'];
  for (let i = 0; i < 5; i++) {
    const y = 0.04 + i * 0.46; g.add(B(0.97, 0.03, 0.33, w, 0, y, 0, 0));
    if (i < 4) { let x = -0.46; while (x < 0.3 + rnd() * 0.15) { const bw = 0.025 + rnd() * 0.035, bh = 0.2 + rnd() * 0.12; g.add(B(bw, bh, 0.22, matPlain(cols[(rnd() * cols.length) | 0], 0.7), x + bw / 2, y + 0.015 + bh / 2, 0.02, 0.003)); x += bw + 0.002; } }
  }
  return g;
}
function buildPlant(c) {
  const g = grp(C(0.2, 0.15, 0.36, matCeramic(c), 0, 0.18, 0, 28), C(0.19, 0.19, 0.02, matPlain('#3a2a1a', 1), 0, 0.35, 0));
  const leafGeo = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2, y = 0.55 + rnd() * 0.75, r = 0.12 + rnd() * 0.2;
    const leaf = new THREE.Mesh(leafGeo, matLeaf(hexVar('#3f7d3a', 0.12, 0.1)));
    leaf.scale.set(0.09, 0.012, 0.26); leaf.position.set(Math.sin(a) * r, y, Math.cos(a) * r); leaf.rotation.set(-0.5 - rnd() * 0.6, a, 0); leaf.castShadow = true; g.add(leaf);
    g.add(C(0.006, 0.006, y - 0.3, matPlain('#4f6b2f'), Math.sin(a) * r * 0.4, 0.3 + (y - 0.3) / 2, Math.cos(a) * r * 0.4, 5));
  }
  return g;
}
function buildLamp(c) {
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.32, 32, 1, true), glowMat(c)); s.position.y = 1.58; s.castShadow = true;
  return grp(C(0.18, 0.2, 0.03, matMetal('#222', 0.4), 0, 0.015, 0, 32), C(0.012, 0.012, 1.55, matMetal('#b08d57', 0.25), 0, 0.79, 0, 10), s, pointLight(1.5, 5));
}
function buildKitchen(c) {
  const f = matPlain(c, 0.35), h = matMetal('#9a9a9a', 0.25), top = mat('marbleTop', () => new THREE.MeshPhysicalMaterial({ map: (FLOORS.marble._proc ||= FLOORS.marble.proc()), roughness: 0.15, clearcoat: 1 }));
  const g = grp(B(2.4, 0.82, 0.58, f, 0, 0.51, 0.01, 0.005), B(2.36, 0.1, 0.5, matPlain('#2a2a2a', 0.8), 0, 0.05, -0.03, 0), B(2.44, 0.04, 0.62, top, 0, 0.94, 0, 0.004),
    B(0.5, 0.012, 0.38, matMetal('#c9c9c9', 0.18), 0.6, 0.962, 0, 0.004), C(0.012, 0.012, 0.3, h, 0.6, 1.11, -0.22, 10), B(0.022, 0.022, 0.18, h, 0.6, 1.26, -0.14, 0.008),
    B(0.6, 0.01, 0.5, matPlain('#0d0d0d', 0.12), -0.6, 0.962, 0, 0.003), B(2.4, 0.7, 0.35, f, 0, 1.85, -0.12, 0.005));
  for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6; g.add(B(0.58, 0.76, 0.015, f, x, 0.51, 0.305, 0.004), B(0.14, 0.012, 0.02, h, x, 0.84, 0.32, 0.005), B(0.58, 0.66, 0.015, f, x, 1.85, 0.06, 0.004)); }
  for (const [x, z] of [[-0.75, -0.1], [-0.45, -0.1], [-0.75, 0.12], [-0.45, 0.12]]) g.add(C(0.07, 0.07, 0.006, matMetal('#333', 0.5), x, 0.97, z, 20));
  return g;
}
function buildFridge(c) {
  const b = matMetal(c, 0.32), h = matMetal('#8c8c8c', 0.2);
  return grp(B(0.75, 1.85, 0.7, b, 0, 0.93, 0, 0.03), B(0.74, 0.008, 0.01, matPlain('#333'), 0, 1.25, 0.352, 0), B(0.025, 0.45, 0.03, h, -0.3, 1.5, 0.38, 0.01), B(0.025, 0.35, 0.03, h, -0.3, 0.95, 0.38, 0.01));
}
function buildRug(c) {
  const r = B(2.0, 0.012, 1.4, matFabric(c), 0, 0.006, 0, 0), b = B(1.8, 0.013, 1.2, matFabric(shade(c, 0.78)), 0, 0.0065, 0, 0);
  r.castShadow = b.castShadow = false; return grp(r, b);
}
function buildWardrobe(c) {
  const w = matWood(c), d = matWood(shade(c, 1.08)), h = matMetal('#b8a27a', 0.25);
  return grp(B(1.2, 2.1, 0.6, w, 0, 1.05, 0, 0.01), B(0.585, 2.0, 0.015, d, -0.297, 1.05, 0.305, 0.004), B(0.585, 2.0, 0.015, d, 0.297, 1.05, 0.305, 0.004),
    B(0.015, 0.3, 0.02, h, -0.04, 1.1, 0.32, 0.005), B(0.015, 0.3, 0.02, h, 0.04, 1.1, 0.32, 0.005));
}
function buildNightstand(c) { const w = matWood(c), h = matMetal('#b8a27a', .25); return grp(B(0.5, 0.5, 0.4, w, 0, 0.3, 0, 0.01), legs4(w, 0.2, 0.15, 0.06, 0.015), B(0.46, 0.2, 0.012, matWood(shade(c, 1.1)), 0, 0.42, 0.2, 0.004), B(0.1, 0.012, 0.02, h, 0, 0.42, 0.215, 0.005)); }
function buildDesk(c) {
  const w = matWood(c), m = matMetal('#2a2a2a', 0.4), scr = B(0.34, 0.22, 0.008, matMetal('#9a9ca0', 0.3), 0, 0.89, -0.05, 0.004); scr.rotation.x = -0.25;
  return grp(B(1.3, 0.04, 0.65, w, 0, 0.75, 0, 0.01), B(0.04, 0.73, 0.6, m, -0.6, 0.365, 0, 0), B(0.4, 0.6, 0.6, w, 0.42, 0.42, 0, 0.008), B(0.34, 0.015, 0.24, matMetal('#9a9ca0', 0.3), 0, 0.778, 0.07, 0.004), scr);
}
function buildToilet(c) { const m = matCeramic(c), bowl = C(0.2, 0.15, 0.4, m, 0, 0.2, 0.05, 28); bowl.scale.z = 1.3; return grp(bowl, B(0.38, 0.03, 0.48, m, 0, 0.415, 0.06, 0.014), B(0.4, 0.38, 0.18, m, 0, 0.6, -0.25, 0.03)); }
function buildBathtub(c) { const m = matCeramic(c); return grp(B(1.7, 0.56, 0.78, m, 0, 0.28, 0, 0.06), B(1.52, 0.01, 0.6, matWater(), 0, 0.52, 0, 0), C(0.015, 0.015, 0.2, matMetal('#c9c9c9', 0.15), -0.75, 0.66, 0, 12)); }
function buildSink(c) {
  const m = matCeramic('#ffffff'), w = matWood(c), h = matMetal('#c9c9c9', 0.15);
  return grp(B(0.8, 0.75, 0.48, w, 0, 0.45, 0, 0.01), B(0.82, 0.04, 0.5, m, 0, 0.84, 0, 0.01), B(0.5, 0.012, 0.34, matPlain('#e9ecee', 0.1), 0, 0.861, 0.02, 0.004),
    C(0.012, 0.012, 0.22, h, 0, 0.96, -0.18, 10), B(0.02, 0.02, 0.12, h, 0, 1.06, -0.13, 0.006), B(0.6, 0.8, 0.02, mat('mirror', () => new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.02 })), 0, 1.55, -0.23, 0.01));
}
function buildShower(c) {
  const glass = mat('showerglass', () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.05, thickness: 0.01 })), h = matMetal('#c9c9c9', 0.15);
  const p1 = B(0.9, 2.0, 0.01, glass, 0, 1.05, 0.45, 0); p1.castShadow = false; const p2 = B(0.01, 2.0, 0.9, glass, 0.45, 1.05, 0, 0); p2.castShadow = false;
  return grp(B(0.9, 0.05, 0.9, matCeramic(c), 0, 0.025, 0, 0.01), p1, p2, C(0.012, 0.012, 1.9, h, -0.4, 1.0, -0.4, 10), C(0.1, 0.1, 0.015, h, -0.3, 1.95, -0.3, 20));
}
function buildStairs(c) {
  const w = matWood(c), n = 16, rise = LEVEL_H / n, run = 0.27, len = n * run, g = new THREE.Group(), rail = matMetal('#2a2a2a', .4);
  for (let i = 0; i < n; i++) g.add(B(1.0, 0.04, run + 0.02, w, 0, rise * (i + 1) - 0.02, len / 2 - run * (i + 0.5), 0.005));
  const ang = Math.atan2(LEVEL_H, len), sl = Math.hypot(LEVEL_H, len);
  for (const x of [-0.52, 0.52]) {
    const s = B(0.04, 0.3, sl, matWood(shade(c, 0.8)), x, LEVEL_H / 2 - 0.05, 0, 0); s.rotation.x = ang; g.add(s);
    const r = B(0.04, 0.04, sl, rail, x, LEVEL_H / 2 + 0.85, 0, 0.01); r.rotation.x = ang; g.add(r);
    for (let i = 0; i < n; i += 3) g.add(B(0.02, 0.9, 0.02, rail, x, rise * (i + 1) + 0.45, len / 2 - run * (i + 0.5), 0));
  }
  g.userData.stairs = { len, width: 1.0 };
  return g;
}
function buildTree(c) {
  const g = grp(C(0.12, 0.18, 2.2, matPlain('#5a4130', 0.95), 0, 1.1, 0, 10));
  const geo = new THREE.IcosahedronGeometry(1, 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 0.88 + 0.12 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6 + v.y * 3) + rnd() * 0.06; p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  geo.computeVertexNormals();
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(geo, matLeaf(hexVar(c, 0.1, 0.1))), s = 0.8 + rnd() * 0.6, a = rnd() * 7;
    m.scale.setScalar(s); m.position.set(Math.cos(a) * (i ? 0.7 : 0), 2.6 + rnd() * 1.1, Math.sin(a) * (i ? 0.7 : 0)); m.castShadow = m.receiveShadow = true; g.add(m);
  }
  return g;
}
function buildBush(c) {
  const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(0.4, 2);
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(geo, matLeaf(hexVar(c, 0.1, 0.1))); m.position.set((rnd() - .5) * 0.6, 0.35 + rnd() * 0.2, (rnd() - .5) * 0.6); m.scale.setScalar(0.8 + rnd() * 0.5); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}
function buildFence(c) {
  const w = matWood(c), g = grp(B(2.0, 0.06, 0.03, w, 0, 0.35, -0.02, 0.005), B(2.0, 0.06, 0.03, w, 0, 0.95, -0.02, 0.005));
  for (let i = 0; i < 11; i++) g.add(B(0.1, 1.2, 0.02, w, -0.95 + i * 0.19, 0.6, 0, 0.005));
  return g;
}
function buildPath(c, o) { const m = B(1.0, 0.03, 2.0, surfaceMaterial(OUTDOOR.paving, 'paving', { pbr: o.pbr }), 0, 0.015, 0, 0); m.castShadow = false; return grp(m); }
function buildDeck(c, o) { const m = B(3.0, 0.1, 3.0, surfaceMaterial(OUTDOOR.deck, 'deck', { pbr: o.pbr }), 0, 0.05, 0, 0.005); return grp(m); }
function buildPool(c, o) {
  const edge = surfaceMaterial(OUTDOOR.paving, 'paving', { pbr: o.pbr }), wm = matWater();
  const water = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 5.6), wm); water.position.y = 0.0; water.receiveShadow = true;
  const floor = B(3.6, 0.02, 5.6, matPlain(c, 0.3), 0, -0.6, 0, 0);
  return grp(B(4.2, 0.08, 0.3, edge, 0, 0.04, 2.95, 0), B(4.2, 0.08, 0.3, edge, 0, 0.04, -2.95, 0), B(0.3, 0.08, 5.6, edge, 1.95, 0.04, 0, 0), B(0.3, 0.08, 5.6, edge, -1.95, 0.04, 0, 0), water, floor);
}
function buildGardenLamp(c) {
  const s = C(0.1, 0.12, 0.25, glowMat('#fff6e0'), 0, 1.0, 0, 16); s.castShadow = false;
  return grp(C(0.04, 0.05, 1.0, matMetal(c, .4), 0, 0.5, 0, 12), s, C(0.13, 0.13, 0.03, matMetal(c, .4), 0, 1.14, 0, 16), pointLight(1.0, 4, '#ffe0b0'));
}

function buildCeilingLamp(c) {
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 0.24, 32, 1, true), glowMat(c)); s.position.y = 0.12; s.castShadow = true;
  return grp(C(0.006, 0.006, 0.6, matMetal('#222', .4), 0, 0.54, 0, 6), C(0.06, 0.06, 0.03, matMetal('#222', .4), 0, 0.85, 0, 16), s);
}
function buildRoundTable(c) { const w = matWood(c); return grp(C(0.55, 0.55, 0.04, w, 0, 0.74, 0, 48), C(0.05, 0.07, 0.72, w, 0, 0.36, 0, 16), C(0.3, 0.32, 0.03, w, 0, 0.015, 0, 32)); }
function buildBarStool(c) { const m = matMetal('#2a2a2a', .35); return grp(C(0.19, 0.19, 0.05, matFabric(c), 0, 0.76, 0, 28), C(0.025, 0.025, 0.72, m, 0, 0.37, 0, 10), C(0.2, 0.2, 0.02, m, 0, 0.01, 0, 28), new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.01, 8, 32), m).translateY(0.3).rotateX(Math.PI / 2)); }
function buildCabinet(c) { const w = matWood(c), h = matMetal('#b8a27a', .25); return grp(B(1.6, 0.75, 0.45, w, 0, 0.45, 0, 0.01), legs4(matMetal('#222', .4), 0.7, 0.18, 0.08, 0.015), [-0.6, -0.2, 0.2, 0.6].map(x => B(0.38, 0.68, 0.012, matWood(shade(c, 1.08)), x, 0.45, 0.226, 0.003)), [-0.43, 0.43].map(x => B(0.012, 0.15, 0.02, h, x, 0.5, 0.24, 0.004))); }
function buildVase(c) { const pts = [[0.0, 0], [0.07, 0], [0.1, 0.08], [0.09, 0.2], [0.05, 0.3], [0.06, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)); const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), matCeramic(c)); m.castShadow = true; return grp(m); }
function buildDeskLamp(c) {
  const m = matMetal(c, .35), arm = B(0.02, 0.4, 0.02, m, 0, 0.25, 0, 0.005); arm.rotation.z = 0.3;
  const s = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.12, 24, 1, true), glowMat('#fff6e0')); s.position.set(0.12, 0.42, 0); s.rotation.z = 0.6;
  const l = pointLight(0.4, 2, '#ffe2b0'); l.position.x = 0.12;
  return grp(C(0.08, 0.09, 0.02, m, 0, 0.01, 0, 24), arm, s, l);
}
function buildMirror() { return grp(B(0.7, 0.9, 0.03, matWood('#b08d57'), 0, 0.45, 0, 0.01), B(0.62, 0.82, 0.01, mat('mirror', () => new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.02 })), 0, 0.45, 0.018, 0)); }
function buildCurtains(c) {
  const g = new THREE.Group(), f = mat('curtain' + c, () => new THREE.MeshStandardMaterial({ color: c, map: fabricTex, roughness: 0.95, side: THREE.DoubleSide }));
  for (const sx of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.55, 2.35, 36, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.3) * 42) * 0.035);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, f); m.position.set(sx * 0.62, 1.22, 0); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  const rod = C(0.012, 0.012, 1.9, matMetal('#2a2a2a', .4), 0, 2.42, 0, 8); rod.rotation.z = Math.PI / 2; g.add(rod);
  return g;
}

// ---------------------------------------------------------------- structure & landscape extras
function buildPost(c) { const w = matWood(c); return grp(B(0.2, LEVEL_H, 0.2, w, 0, LEVEL_H / 2, 0, 0.01), B(0.34, 0.12, 0.34, matPlain('#8d8a84', 0.9), 0, 0.06, 0, 0.01)); }
function buildColumn(c) {
  const m = matPlain(c, 0.55), h = WALL_H;
  return grp(B(0.42, 0.14, 0.42, m, 0, 0.07, 0, 0.01), C(0.14, 0.16, h - 0.32, m, 0, h / 2, 0, 28), C(0.19, 0.16, 0.08, m, 0, h - 0.2, 0, 28), B(0.44, 0.12, 0.44, m, 0, h - 0.06, 0, 0.01));
}
function buildRailing(c) {
  const m = c.startsWith('#2') || c.startsWith('#1') ? matMetal(c, 0.4) : matWood(c), g = grp(B(2.0, 0.05, 0.06, m, 0, 1.0, 0, 0.01), B(2.0, 0.04, 0.04, m, 0, 0.12, 0, 0.005));
  for (let i = 0; i <= 10; i++) g.add(B(0.03, 0.9, 0.03, m, -1 + i * 0.2, 0.55, 0, 0.004));
  return g;
}
function buildTurret(c) {
  const R = 1.3, H = LEVEL_H * 2 - 0.2, body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 12), matPlain(c, 0.8));
  body.position.y = H / 2; body.castShadow = body.receiveShadow = true;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(R + 0.3, 3.0, 12), matPlain('#3d4148', 0.7)); roof.position.y = H + 1.5; roof.castShadow = true;
  const g = grp(body, roof, C(R + 0.05, R + 0.05, 0.12, matPlain('#f2efe9', 0.5), 0, H, 0, 12), C(0.03, 0.03, 0.8, matMetal('#2a2a2a', .4), 0, H + 3.3, 0, 8));
  for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, win = B(0.55, 1.1, 0.06, matGlass(), Math.sin(a) * (R + 0.01), 1.5 + k * LEVEL_H, Math.cos(a) * (R + 0.01), 0);
    win.rotation.y = a; win.castShadow = false; g.add(win);
  }
  return g;
}
function buildPond(c) {
  const shape = new THREE.Shape(); shape.absellipse(0, 0, 1.3, 0.85, 0, Math.PI * 2);
  const water = new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), matWater()); water.rotation.x = -Math.PI / 2; water.position.y = 0.03;
  const bed = new THREE.Mesh(new THREE.ShapeGeometry(shape, 32), matPlain('#1d2b2a', 0.9)); bed.rotation.x = -Math.PI / 2; bed.position.y = 0.005;
  const g = grp(water, bed), rock = matPlain('#8a857c', 0.95);
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * Math.PI * 2, r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + rnd() * 0.08, 0), rock);
    r.position.set(Math.cos(a) * 1.38, 0.06, Math.sin(a) * 0.93); r.rotation.set(rnd() * 3, rnd() * 3, 0); r.castShadow = r.receiveShadow = true; g.add(r);
  }
  for (let i = 0; i < 3; i++) { const f = C(0.06, 0.06, 0.02, matPlain(i ? '#e8742c' : '#f2f2f2', 0.4), (rnd() - .5) * 1.4, 0.02, (rnd() - .5) * 0.8, 12); f.scale.x = 2.2; f.rotation.y = rnd() * 6; g.add(f); }
  return g;
}
function buildBamboo(c) {
  const g = new THREE.Group(), stem = matPlain('#7a9a3a', 0.5);
  for (let i = 0; i < 9; i++) {
    const h = 3 + rnd() * 2, x = (rnd() - .5) * 0.7, z = (rnd() - .5) * 0.7, s = C(0.025, 0.035, h, stem, x, h / 2, z, 8);
    s.rotation.z = (rnd() - .5) * 0.12; g.add(s);
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), matLeaf(hexVar(c, 0.1, 0.1))); l.scale.set(1, 0.45, 1); l.position.set(x + (rnd() - .5) * 0.4, h * (0.55 + k * 0.13), z + (rnd() - .5) * 0.4); l.castShadow = true; g.add(l); }
  }
  return g;
}
function buildStoneLantern() {
  const m = matPlain('#9a958b', 0.95);
  return grp(B(0.5, 0.12, 0.5, m, 0, 0.06, 0, 0.02), C(0.09, 0.11, 0.55, m, 0, 0.39, 0, 10), B(0.4, 0.08, 0.4, m, 0, 0.7, 0, 0.02),
    B(0.3, 0.26, 0.3, matPlain('#d9c9a0', 0.9), 0, 0.87, 0, 0.02), new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.25, 4), m).translateY(1.12).rotateY(Math.PI / 4), pointLight(0.87, 1.2, '#ffd9a0'));
}
function buildSolar() {
  const panel = mat('solar', () => new THREE.MeshPhysicalMaterial({ color: '#16233a', metalness: 0.4, roughness: 0.15, clearcoat: 1 })), fr = matMetal('#b9bcc0', 0.35);
  const top = grp(B(1.7, 0.04, 1.05, fr, 0, 0, 0, 0.004), B(1.64, 0.012, 0.99, panel, 0, 0.022, 0, 0)); top.position.y = 0.9; top.rotation.x = -0.35;
  return grp(top, B(0.05, 0.9, 0.05, fr, -0.75, 0.45, 0.3, 0), B(0.05, 0.9, 0.05, fr, 0.75, 0.45, 0.3, 0), B(0.05, 0.6, 0.05, fr, -0.75, 0.3, -0.3, 0), B(0.05, 0.6, 0.05, fr, 0.75, 0.3, -0.3, 0));
}
function buildTank(c) { const m = matPlain(c, 0.4); return grp(C(0.62, 0.62, 1.5, m, 0, 0.95, 0, 32), C(0.25, 0.25, 0.12, m, 0, 1.76, 0, 24), B(1.3, 0.2, 1.3, matPlain('#8d8a84', 0.9), 0, 0.1, 0, 0.01)); }
function buildPalm(c) {
  const g = new THREE.Group(), trunk = matPlain('#8a7258', 0.95), lean = (rnd() - .5) * 0.5;
  let x = 0, y = 0;
  for (let i = 0; i < 10; i++) { const s = C(0.13 - i * 0.004, 0.15 - i * 0.004, 0.62, trunk, x, y + 0.31, 0, 10); s.rotation.z = -lean * 0.25; g.add(s); x += lean * 0.08 * i * 0.2; y += 0.6; }
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, frond = new THREE.Group(), leaf = mat('palm' + c + (i % 3), () => new THREE.MeshStandardMaterial({ color: hexVar(c, 0.1, 0.1), roughness: 0.7, side: THREE.DoubleSide }));
    for (let k = 0; k < 8; k++) { const seg = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.36), leaf); seg.position.set(0, -k * k * 0.018, 0.2 + k * 0.3); seg.rotation.x = -Math.PI / 2 + k * 0.12; seg.castShadow = true; frond.add(seg); }
    frond.position.set(x, y, 0); frond.rotation.y = a; frond.rotation.x = 0.15; g.add(frond);
  }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), matPlain('#6b5a2a', 0.8)).translateX(x).translateY(y - 0.1));
  return g;
}

// ---------------------------------------------------------------- catalog
// ph: Poly Haven model id; phRot: extra rotation so the model faces +Z (front)
export const CATALOG = {
  sofa:      { cat: 'living',  en: 'Sofa',         fil: 'Sofa',           icon: '🛋️', color: '#5b6b7f', build: c => buildSofa(c), ph: 'sofa_03' },
  armchair:  { cat: 'living',  en: 'Armchair',     fil: 'Armchair',       icon: '💺', color: '#b5835a', build: c => buildSofa(c, 0.95), ph: 'modern_arm_chair_01' },
  lounge:    { cat: 'living',  en: 'Lounge chair', fil: 'Lounge chair',   icon: '🪑', color: '#6b4a32', build: c => buildSofa(c, 0.9), ph: 'mid_century_lounge_chair' },
  coffee:    { cat: 'living',  en: 'Coffee table', fil: 'Coffee table',   icon: '☕', color: '#8b5e3c', build: buildCoffee, ph: 'modern_coffee_table_01' },
  side:      { cat: 'living',  en: 'Side table',   fil: 'Maliit na mesa', icon: '⚪', color: '#8b5e3c', build: buildSideTable, ph: 'side_table_01' },
  ottoman:   { cat: 'living',  en: 'Ottoman',      fil: 'Ottoman',        icon: '🟤', color: '#8f6a4a', build: c => grp(B(0.6, 0.4, 0.6, matFabric(c), 0, 0.22, 0, 0.06)), ph: 'Ottoman_01' },
  tv:        { cat: 'living',  en: 'TV & stand',   fil: 'TV at stand',    icon: '📺', color: '#6e4b33', build: buildTV },
  rug:       { cat: 'living',  en: 'Rug',          fil: 'Alpombra',       icon: '🟫', color: '#c9b79c', build: buildRug, flat: true },
  plant:     { cat: 'living',  en: 'Plant',        fil: 'Halaman',        icon: '🪴', color: '#d8d2c8', build: buildPlant, ph: 'potted_plant_04' },
  lamp:      { cat: 'living',  en: 'Floor lamp',   fil: 'Floor lamp',     icon: '💡', color: '#f1e6d2', build: buildLamp },
  shelf:     { cat: 'living',  en: 'Bookshelf',    fil: 'Bookshelf',      icon: '📚', color: '#7a5435', build: buildShelf },
  dining:    { cat: 'dining',  en: 'Dining table', fil: 'Hapag-kainan',   icon: '🍽️', color: '#9a6b43', build: buildDining },
  chair:     { cat: 'dining',  en: 'Chair',        fil: 'Upuan',          icon: '🪑', color: '#c8b8a0', build: buildChair, ph: 'dining_chair_02' },
  kitchen:   { cat: 'dining',  en: 'Kitchen',      fil: 'Kusina',         icon: '🍳', color: '#e9e4da', build: buildKitchen },
  fridge:    { cat: 'dining',  en: 'Fridge',       fil: 'Ref',            icon: '🧊', color: '#d9dcdf', build: buildFridge },
  bed:       { cat: 'bedroom', en: 'Bed',          fil: 'Kama',           icon: '🛏️', color: '#8fa6b5', build: buildBed },
  nightstand:{ cat: 'bedroom', en: 'Nightstand',   fil: 'Nightstand',     icon: '🗃️', color: '#7a5435', build: buildNightstand, ph: 'ClassicNightstand_01' },
  wardrobe:  { cat: 'bedroom', en: 'Wardrobe',     fil: 'Aparador',       icon: '🗄️', color: '#a07850', build: buildWardrobe },
  desk:      { cat: 'bedroom', en: 'Desk',         fil: 'Desk',           icon: '💻', color: '#b48a5e', build: buildDesk },
  toilet:    { cat: 'bath',    en: 'Toilet',       fil: 'Inidoro',        icon: '🚽', color: '#ffffff', build: buildToilet },
  sink:      { cat: 'bath',    en: 'Vanity sink',  fil: 'Lababo',         icon: '🚰', color: '#6e5442', build: buildSink },
  bathtub:   { cat: 'bath',    en: 'Bathtub',      fil: 'Bathtub',        icon: '🛁', color: '#ffffff', build: buildBathtub },
  shower:    { cat: 'bath',    en: 'Shower',       fil: 'Shower',         icon: '🚿', color: '#e8e8e6', build: buildShower },
  stairs:    { cat: 'structure', en: 'Stairs',     fil: 'Hagdan',         icon: '🪜', color: '#8b6a4a', build: buildStairs, stairs: true },
  column:    { cat: 'structure', en: 'Column',     fil: 'Haligi',         icon: '🏛️', color: '#f2efe9', build: buildColumn, tall: true },
  post:      { cat: 'structure', en: 'Stilt post', fil: 'Poste (silong)', icon: '🪵', color: '#6b4a32', build: buildPost },
  railing:   { cat: 'structure', en: 'Railing (2 m)', fil: 'Barandilya (2 m)', icon: '🚧', color: '#2a2a2a', build: buildRailing },
  turret:    { cat: 'structure', en: 'Turret tower', fil: 'Tore (turret)', icon: '🏰', color: '#c9b8a6', build: buildTurret, tall: true },
  palm:      { cat: 'outdoor', en: 'Coconut palm', fil: 'Niyog',          icon: '🌴', color: '#5f8a3a', build: buildPalm },
  bamboo:    { cat: 'outdoor', en: 'Bamboo',       fil: 'Kawayan',        icon: '🎋', color: '#6e9a3c', build: buildBamboo },
  pond:      { cat: 'outdoor', en: 'Koi pond',     fil: 'Koi pond',       icon: '🐟', color: '#5aa7c2', build: buildPond, flat: true },
  lantern:   { cat: 'outdoor', en: 'Stone lantern', fil: 'Batong parol',  icon: '🏮', color: '#9a958b', build: buildStoneLantern },
  solar:     { cat: 'outdoor', en: 'Solar panel',  fil: 'Solar panel',    icon: '☀️', color: '#16233a', build: buildSolar },
  tank:      { cat: 'outdoor', en: 'Water tank',   fil: 'Tangke ng tubig', icon: '🛢️', color: '#3a6ea5', build: buildTank },
  tree:      { cat: 'outdoor', en: 'Tree',         fil: 'Puno',           icon: '🌳', color: '#3f6f32', build: buildTree },
  bush:      { cat: 'outdoor', en: 'Bush',         fil: 'Halamanan',      icon: '🌿', color: '#4a7a36', build: buildBush },
  planter:   { cat: 'outdoor', en: 'Planter box',  fil: 'Paso (kahon)',   icon: '🌼', color: '#6b4a32', build: buildBush, ph: 'planter_box_01' },
  fence:     { cat: 'outdoor', en: 'Fence (2 m)',  fil: 'Bakod (2 m)',    icon: '🚧', color: '#d8cfc0', build: buildFence },
  path:      { cat: 'outdoor', en: 'Paving',       fil: 'Daanan',         icon: '⬜', color: '#a59d92', build: buildPath, flat: true },
  deck:      { cat: 'outdoor', en: 'Wood deck',    fil: 'Deck',           icon: '🟧', color: '#9b7350', build: buildDeck, flat: true },
  pool:      { cat: 'outdoor', en: 'Pool',         fil: 'Pool',           icon: '🏊', color: '#5aa7c2', build: buildPool, flat: true },
  bench:     { cat: 'outdoor', en: 'Garden bench', fil: 'Bangko',         icon: '🪵', color: '#7a5a3c', build: c => buildSofa(c, 1.4), ph: 'painted_wooden_bench' },
  patioSet:  { cat: 'outdoor', en: 'Patio set',    fil: 'Patio set',      icon: '⛱️', color: '#9a6b43', build: buildDining, ph: 'outdoor_table_chair_set_01' },
  gardenLamp:{ cat: 'outdoor', en: 'Garden lamp',  fil: 'Ilaw sa hardin', icon: '🏮', color: '#2a2a2a', build: buildGardenLamp },
  ceilingLamp:{ cat: 'living', en: 'Ceiling lamp', fil: 'Ilaw sa kisame', icon: '🔆', color: '#f3ead8', build: buildCeilingLamp, ph: 'modern_ceiling_lamp_01', ceiling: true, light: { y: -0.35, base: 7 }, flat: true, tall: true },
  curtains:  { cat: 'living',  en: 'Curtains',     fil: 'Kurtina',        icon: '🪟', color: '#d9cdb8', build: buildCurtains, flat: true, tall: true },
  cabinet:   { cat: 'living',  en: 'Sideboard',    fil: 'Kabinet',        icon: '🗃️', color: '#7a5435', build: buildCabinet, ph: 'modern_wooden_cabinet' },
  vase:      { cat: 'living',  en: 'Vase',         fil: 'Plorera',        icon: '🏺', color: '#2f4d5a', build: buildVase, ph: 'ceramic_vase_01', flat: true },
  roundTable:{ cat: 'dining',  en: 'Round table',  fil: 'Bilog na mesa',  icon: '⭕', color: '#9a6b43', build: buildRoundTable, ph: 'round_wooden_table_01' },
  barStool:  { cat: 'dining',  en: 'Bar stool',    fil: 'Bar stool',      icon: '🍸', color: '#3a3a3a', build: buildBarStool, ph: 'bar_chair_round_01' },
  deskLamp:  { cat: 'bedroom', en: 'Desk lamp',    fil: 'Desk lamp',      icon: '🔦', color: '#2a2a2a', build: buildDeskLamp, elev: 0.77, flat: true },
  mirror:    { cat: 'bath',    en: 'Wall mirror',  fil: 'Salamin',        icon: '🪞', color: '#b08d57', build: buildMirror, ph: 'ornate_mirror_01', elev: 1.1, flat: true, tall: true },
};
