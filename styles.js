// House style presets: each style is a recipe that the generator turns into walls, floors, furniture and garden.
import { CATALOG, WALL_T, WALL_H } from './furniture.js';

export const STYLE_GROUPS = [
  { id: 'ph', en: 'Popular in the Philippines', fil: 'Sikat sa Pilipinas' },
  { id: 'classic', en: 'Classic & traditional', fil: 'Klasiko at tradisyonal' },
  { id: 'modern', en: 'Modern & unique', fil: 'Moderno at kakaiba' },
  { id: 'structure', en: 'By building type', fil: 'Ayon sa uri ng gusali' },
];

// w × d footprint (m), floors, roof shape + material, wall finish (ground / upper), colors, windows, garden…
export const STYLES = [
  // ---------------- Philippines
  { id: 'modernTropical', g: 'ph', icon: '🌴', en: 'Modern Tropical', fil: 'Modern Tropical',
    den: 'Clean lines with wood, stone and big windows for airflow and daylight.', dfil: 'Modernong linya, kahoy, bato at malalaking bintana para sa hangin at liwanag.',
    w: 12, d: 10, floors: 2, roof: 'hip', rmat: 'grey', pitch: 20, fin: ['fieldstone', 'paint'], col: ['#ffffff', '#f3f0ea'], win: 'big', floor: 'tile', bed: 'oak', garden: 'tropical', pool: true, deck: true, wkind: 'dark' },
  { id: 'minimalist', g: 'ph', icon: '⬜', en: 'Modern Minimalist', fil: 'Modern Minimalist',
    den: 'Simple, uncluttered, neutral white, grey and black — less is more.', dfil: 'Simple at malinis, neutral na puti, gray at itim — "less is more".',
    w: 11, d: 10, floors: 2, roof: 'flat', rmat: 'flat', fin: ['paint', 'paint'], col: ['#f4f4f2', '#3a3c40'], win: 'full', floor: 'concrete', bed: 'whiteoak', garden: 'minimal', wkind: 'dark' },
  { id: 'contemporary', g: 'ph', icon: '🏙️', en: 'Contemporary', fil: 'Contemporary',
    den: 'Bold shapes, large glass and a mix of steel, concrete and wood.', dfil: 'Kakaibang hugis, malalaking salamin, halo ng bakal, semento at kahoy.',
    w: 13, d: 10, floors: 2, roof: 'shed', rmat: 'metal', pitch: 8, fin: ['concrete', 'wood'], col: ['#ffffff', '#ffffff'], win: 'full', floor: 'tile', bed: 'walnut', garden: 'minimal', pool: true, wkind: 'dark' },
  { id: 'zen', g: 'ph', icon: '🎋', en: 'Zen / Asian Modern', fil: 'Zen / Asian Modern',
    den: 'Calm Japanese–Balinese feel: low roof, wood accents, koi pond and bamboo.', dfil: 'Mapayapa, istilong Japanese/Balinese: mababang bubong, kahoy, koi pond at kawayan.',
    w: 12, d: 9, floors: 1, roof: 'hip', rmat: 'slate', pitch: 20, fin: ['plaster'], col: ['#efe9dd'], win: 'big', floor: 'walnut', bed: 'whiteoak', garden: 'zen', deck: true, wkind: 'dark' },
  { id: 'bahayKubo', g: 'ph', icon: '🛖', en: 'Bahay Kubo', fil: 'Bahay Kubo',
    den: 'Traditional bamboo and nipa hut raised on stilts, with a steep thatched roof.', dfil: 'Tradisyonal na kubo na kawayan at nipa, nakaangat sa poste, matarik na bubong.',
    w: 6, d: 5, floors: 1, stilts: true, roof: 'steep', rmat: 'thatch', pitch: 45, fin: ['bamboo'], col: ['#ffffff'], win: 'small', floor: 'bamboo', garden: 'tropical', program: 'tiny', post: '#6b4a32', rail: '#8a6a3c' },
  { id: 'modernKubo', g: 'ph', icon: '🏝️', en: 'Modern Bahay Kubo', fil: 'Modernong Bahay Kubo',
    den: 'Kubo-inspired: raised, airy, high ceiling, bamboo walls with a modern metal roof.', dfil: 'Inspirado sa kubo: nakaangat, maaliwalas, kawayan na pader at modernong yero.',
    w: 9, d: 7, floors: 1, stilts: true, roof: 'steep', rmat: 'metal', pitch: 38, fin: ['bamboo'], col: ['#ffffff'], win: 'big', floor: 'bamboo', bed: 'bamboo', garden: 'tropical', post: '#3b2a1e', rail: '#3b2a1e' },
  { id: 'bahayNaBato', g: 'ph', icon: '🏛️', en: 'Bahay na Bato', fil: 'Bahay na Bato',
    den: 'Spanish-era house: stone ground floor, wooden upper floor with capiz windows.', dfil: 'Panahon ng Kastila: batong ibaba, kahoy na itaas at capiz na bintana.',
    w: 12, d: 10, floors: 2, roof: 'hip', rmat: 'spanish', pitch: 26, fin: ['stone', 'wood'], col: ['#ffffff', '#ffffff'], win: ['small', 'capiz'], floor: 'cobble', bed: 'walnut', garden: 'lush' },
  { id: 'mediterranean', g: 'ph', icon: '🍋', en: 'Mediterranean', fil: 'Mediterranean',
    den: 'Spanish/Italian look: terracotta roof, warm stucco walls, columns and a pool.', dfil: 'Istilong Spain/Italy: terracotta na bubong, stucco, haligi at pool.',
    w: 13, d: 10, floors: 2, roof: 'hip', rmat: 'spanish', pitch: 22, fin: ['stucco', 'stucco'], col: ['#f1e2c6', '#f1e2c6'], win: 'normal', floor: 'terrazzo', bed: 'tile', garden: 'lush', pool: true, porch: 'columns' },
  // ---------------- Classic
  { id: 'victorian', g: 'classic', icon: '🏰', en: 'Victorian', fil: 'Victorian',
    den: 'Elegant and detailed: steep roof, a corner turret and a front porch.', dfil: 'Elegante: matarik na bubong, maliit na tore at beranda sa harap.',
    w: 11, d: 10, floors: 2, roof: 'steep', rmat: 'slate', pitch: 45, fin: ['siding', 'siding'], col: ['#b9c9cf', '#b9c9cf'], win: 'tall', floor: 'herringbone', bed: 'walnut', garden: 'lush', porch: 'columns', turret: true, fence: true },
  { id: 'craftsman', g: 'classic', icon: '🪵', en: 'Craftsman / Bungalow', fil: 'Craftsman / Bungalow',
    den: 'Low and wide with a big front porch, natural wood and stone.', dfil: 'Mababa at malapad, malaking beranda sa harap, kahoy at bato.',
    w: 13, d: 10, floors: 1, roof: 'gable', rmat: 'grey', pitch: 22, fin: ['siding'], col: ['#8fa07e'], win: 'normal', floor: 'oak', bed: 'oak', garden: 'lush', porch: 'columns' },
  { id: 'colonial', g: 'classic', icon: '🇺🇸', en: 'Colonial (Georgian)', fil: 'Colonial (Georgian)',
    den: 'Symmetric two-storey brick house with front columns.', dfil: 'Simetrikong dalawang palapag na brick, may haligi sa harap.',
    w: 14, d: 10, floors: 2, roof: 'gable', rmat: 'slate', pitch: 32, fin: ['brick', 'brick'], col: ['#ffffff', '#ffffff'], win: 'tall', floor: 'oak', bed: 'oak', garden: 'formal', porch: 'columns', fence: true },
  { id: 'tudor', g: 'classic', icon: '🏴', en: 'Tudor', fil: 'Tudor',
    den: 'Medieval English style: half-timber upper walls and steep roofs.', dfil: 'Istilong medieval ng England: half-timber na pader at matarik na bubong.',
    w: 11, d: 10, floors: 2, roof: 'steep', rmat: 'redslate', pitch: 48, fin: ['brick', 'halftimber'], col: ['#ffffff', '#ffffff'], win: 'normal', floor: 'walnut', bed: 'walnut', garden: 'lush', wkind: 'dark' },
  { id: 'farmhouse', g: 'classic', icon: '🌾', en: 'Modern Farmhouse', fil: 'Modern Farmhouse',
    den: 'White siding, black windows, metal roof and a wide porch.', dfil: 'Puting siding, itim na bintana, yerong bubong at malawak na beranda.',
    w: 13, d: 10, floors: 2, roof: 'steep', rmat: 'metal', pitch: 40, fin: ['siding', 'siding'], col: ['#f5f4f0', '#f5f4f0'], win: 'tall', floor: 'oak', bed: 'whiteoak', garden: 'farm', porch: 'posts', fence: true, wkind: 'dark' },
  { id: 'cottage', g: 'classic', icon: '🏡', en: 'Cottage', fil: 'Cottage',
    den: 'Small and cozy countryside home of stone with a garden.', dfil: 'Maliit at komportableng bahay probinsya na bato, may hardin.',
    w: 9, d: 8, floors: 1, roof: 'steep', rmat: 'thatch', pitch: 45, fin: ['fieldstone'], col: ['#ffffff'], win: 'small', floor: 'walnut', bed: 'oak', garden: 'cottage', fence: true },
  { id: 'ranch', g: 'classic', icon: '🐎', en: 'Ranch', fil: 'Ranch',
    den: 'Long single-storey home, open plan, direct access to the yard.', dfil: 'Mahabang isang palapag, open plan, diretsong labasan sa bakuran.',
    w: 17, d: 9, floors: 1, roof: 'hip', rmat: 'grey', pitch: 18, fin: ['siding'], col: ['#d9c8ad'], win: 'big', floor: 'oak', bed: 'carpet', garden: 'farm', deck: true },
  // ---------------- Modern & unique
  { id: 'industrial', g: 'modern', icon: '🏭', en: 'Industrial', fil: 'Industrial',
    den: 'Warehouse feel: exposed brick, raw concrete and steel-framed glass.', dfil: 'Parang bodega: nakalantad na brick, semento at bakal na bintana.',
    w: 12, d: 10, floors: 2, roof: 'flat', rmat: 'flat', fin: ['brick', 'concrete'], col: ['#ffffff', '#ffffff'], win: 'full', floor: 'concrete', bed: 'walnut', garden: 'minimal', wkind: 'dark' },
  { id: 'midCentury', g: 'modern', icon: '🛋️', en: 'Mid-Century Modern', fil: 'Mid-Century Modern',
    den: '1950s–60s: low sloped roof, walls of glass, wood and nature.', dfil: '1950s–60s: mababang bubong, salaming pader, kahoy at kalikasan.',
    w: 15, d: 9, floors: 1, roof: 'shed', rmat: 'wood', pitch: 7, fin: ['wood'], col: ['#ffffff'], win: 'full', floor: 'terrazzo', bed: 'walnut', garden: 'tropical', pool: true, wkind: 'dark' },
  { id: 'scandinavian', g: 'modern', icon: '❄️', en: 'Scandinavian / Nordic', fil: 'Scandinavian / Nordic',
    den: 'Bright and simple: white walls, light wood, steep dark roof.', dfil: 'Maliwanag at simple: puting pader, mapusyaw na kahoy, madilim na bubong.',
    w: 10, d: 9, floors: 2, roof: 'steep', rmat: 'metal', pitch: 42, fin: ['siding', 'siding'], col: ['#f7f7f5', '#f7f7f5'], win: 'big', floor: 'whiteoak', bed: 'whiteoak', garden: 'minimal', wkind: 'dark' },
  { id: 'brutalist', g: 'modern', icon: '🧱', en: 'Brutalist', fil: 'Brutalist',
    den: 'Raw poured concrete, heavy geometric blocks, no decoration.', dfil: 'Purong semento, mabibigat na geometric na hugis, walang palamuti.',
    w: 12, d: 10, floors: 2, roof: 'flat', rmat: 'flat', fin: ['concrete', 'concrete'], col: ['#ffffff', '#ffffff'], win: 'big', floor: 'concrete', bed: 'concrete', garden: 'minimal', wkind: 'dark' },
  { id: 'aframe', g: 'modern', icon: '🔺', en: 'A-Frame House', fil: 'A-Frame House',
    den: 'The roof slopes all the way to the ground like the letter A — great for cool mountains.', dfil: 'Hugis "A" ang bubong hanggang lupa — bagay sa Tagaytay o Baguio.',
    w: 7, d: 11, floors: 1, roof: 'aframe', rmat: 'metal', fin: ['wood'], col: ['#ffffff'], win: 'big', floor: 'oak', bed: 'oak', garden: 'forest', deck: true, wkind: 'dark' },
  { id: 'container', g: 'modern', icon: '📦', en: 'Container Van House', fil: 'Container Van House',
    den: 'Recycled steel shipping containers: fast to build, strong and modular.', dfil: 'Gawa sa recycled na container: mabilis itayo, matibay at modular.',
    w: 12.2, d: 4.9, floors: 1, roof: 'flat', rmat: 'flat', fin: ['metal'], col: ['#2f6f8f'], win: 'full', floor: 'concrete', program: 'linear', garden: 'minimal', deck: true, wkind: 'dark' },
  { id: 'tiny', g: 'modern', icon: '🏠', en: 'Tiny House', fil: 'Tiny House',
    den: 'About 25 m², cleverly planned so everything fits.', dfil: 'Mga 25 m², matalinong disenyo para magkasya ang lahat.',
    w: 7.5, d: 3.6, floors: 1, roof: 'gable', rmat: 'metal', pitch: 30, fin: ['wood'], col: ['#ffffff'], win: 'normal', floor: 'oak', program: 'linear', garden: 'cottage' },
  { id: 'dome', g: 'modern', icon: '⚪', en: 'Geodesic Dome', fil: 'Geodesic Dome',
    den: 'Round dome of joined triangles — very strong against typhoons and earthquakes.', dfil: 'Bilog na simboryo ng mga tatsulok — matibay sa bagyo at lindol.',
    w: 9, d: 9, floors: 1, roof: 'dome', rmat: 'flat', fin: ['paint'], col: ['#f1efea'], win: 'normal', floor: 'concrete', bed: 'oak', garden: 'minimal' },
  { id: 'earthship', g: 'modern', icon: '♻️', en: 'Earthship / Eco House', fil: 'Earthship / Eco House',
    den: 'Recycled materials, solar power and rainwater harvesting.', dfil: 'Recycled na materyales, solar power at pag-ipon ng tubig-ulan.',
    w: 13, d: 8, floors: 1, roof: 'shed', rmat: 'metal', pitch: 9, fin: ['stucco'], col: ['#d8b88c'], win: 'full', floor: 'cobble', bed: 'bamboo', garden: 'eco', wkind: 'dark' },
  // ---------------- By structure
  { id: 'bungalow', g: 'structure', icon: '🏘️', en: 'Bungalow (1 storey)', fil: 'Bungalow (1 palapag)',
    den: 'A single-storey home — the most common Filipino house.', dfil: 'Bahay na may isang palapag lang — pinakakaraniwan sa Pilipinas.',
    w: 11, d: 9, floors: 1, roof: 'hip', rmat: 'clay', pitch: 24, fin: ['paint'], col: ['#f3e6d0'], win: 'normal', floor: 'tile', bed: 'oak', garden: 'tropical', fence: true },
  { id: 'twoStorey', g: 'structure', icon: '🏢', en: 'Two-Storey', fil: 'Dalawang palapag',
    den: 'Living, kitchen and dining below; bedrooms upstairs.', dfil: 'Sala, kusina at kainan sa baba; mga kwarto sa itaas.',
    w: 10, d: 9, floors: 2, roof: 'gable', rmat: 'grey', pitch: 27, fin: ['paint', 'paint'], col: ['#ece6dc', '#ece6dc'], win: 'normal', floor: 'tile', bed: 'oak', garden: 'tropical' },
  { id: 'splitLevel', g: 'structure', icon: '📶', en: 'Split-Level', fil: 'Split-Level',
    den: 'Floors at different heights: a one-storey wing beside a two-storey wing.', dfil: 'Hindi magkapantay na palapag: isang palapag na bahagi katabi ng dalawang palapag.',
    w: 16, d: 9, floors: 2, split: true, roof: 'gable', rmat: 'grey', pitch: 24, fin: ['paint', 'siding'], col: ['#e9e2d4', '#c9d3d6'], win: 'big', floor: 'oak', bed: 'carpet', garden: 'lush' },
  { id: 'duplex', g: 'structure', icon: '🏚️', en: 'Duplex', fil: 'Duplex',
    den: 'One building split into two separate homes sharing the middle wall.', dfil: 'Isang gusali na hinati sa dalawang tirahan, magkadikit ang gitnang pader.',
    w: 14, d: 9, floors: 2, units: 2, roof: 'gable', rmat: 'grey', pitch: 25, fin: ['paint', 'paint'], col: ['#e8dfcf', '#e8dfcf'], win: 'normal', floor: 'tile', bed: 'oak', garden: 'minimal' },
  { id: 'townhouse', g: 'structure', icon: '🏬', en: 'Townhouse / Row House', fil: 'Townhouse / Row House',
    den: 'Narrow homes joined side by side, usually two to three storeys.', dfil: 'Magkakatabing makikitid na bahay na magkakadikit ang pader.',
    w: 18, d: 10, floors: 2, units: 3, roof: 'gable', rmat: 'clay', pitch: 25, fin: ['paint', 'paint'], col: ['#efe3cf', '#efe3cf'], win: 'normal', floor: 'tile', bed: 'oak', garden: 'minimal', unitColors: ['#efe3cf', '#d9e4e8', '#eed8d2'] },
  { id: 'loft', g: 'structure', icon: '🪜', en: 'Loft Type', fil: 'Loft Type',
    den: 'Very high ceiling with a mezzanine bedroom over half of the house.', dfil: 'Napakataas na kisame, may mezzanine na kwarto sa itaas.',
    w: 10, d: 10, floors: 2, loft: true, roof: 'shed', rmat: 'metal', pitch: 12, fin: ['brick', 'brick'], col: ['#ffffff', '#ffffff'], win: 'full', floor: 'concrete', bed: 'walnut', garden: 'minimal', wkind: 'dark' },
  { id: 'mansion', g: 'structure', icon: '👑', en: 'Mansion / Villa', fil: 'Mansion / Villa',
    den: 'Large luxurious home with many rooms, columns, wide yard and pool.', dfil: 'Malaki at marangya: maraming kwarto, haligi, malawak na bakuran at pool.',
    w: 22, d: 12, floors: 2, roof: 'hip', rmat: 'slate', pitch: 24, fin: ['stucco', 'stucco'], col: ['#f6f3ec', '#f6f3ec'], win: 'tall', floor: 'marble', bed: 'herringbone', garden: 'formal', pool: true, porch: 'columns', fence: true },
  { id: 'cabin', g: 'structure', icon: '🌲', en: 'Cabin / Chalet', fil: 'Cabin / Chalet',
    den: 'Log or timber home in the woods or mountains.', dfil: 'Bahay na troso o kahoy sa kagubatan o bundok.',
    w: 10, d: 8, floors: 1, roof: 'steep', rmat: 'wood', pitch: 40, fin: ['log'], col: ['#ffffff'], win: 'normal', floor: 'walnut', bed: 'walnut', garden: 'forest', porch: 'posts' },
  { id: 'stilt', g: 'structure', icon: '🌊', en: 'Stilt House', fil: 'Bahay sa poste (Stilt)',
    den: 'Raised on tall posts — for beaches, rivers and flood-prone areas.', dfil: 'Nakatayo sa matataas na poste — para sa tabing-dagat, ilog at bahaing lugar.',
    w: 10, d: 8, floors: 1, stilts: true, roof: 'hip', rmat: 'metal', pitch: 22, fin: ['siding'], col: ['#cfe3e6'], win: 'big', floor: 'oak', bed: 'oak', garden: 'beach', post: '#e8e4dc', rail: '#f2efe9' },
];

const P = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeHouse(S, uid, DEFAULTS) {
  const walls = [], floors = [], items = [], perim = [];
  const r3 = v => Math.round(v * 1000) / 1000;
  const I = (type, x, z, rot = 0, level = 0, extra = {}) => { items.push({ id: uid(), type, x: r3(x), z: r3(z), rot, level, scale: [1, 1, 1], elev: CATALOG[type].elev || 0, color: CATALOG[type].color, ...extra }); };
  const F = (x1, z1, x2, z2, mat, level, extra = {}) => { if (x2 - x1 > 0.05 && z2 - z1 > 0.05) floors.push({ id: uid(), level, mat, pts: [[r3(x1), r3(z1)], [r3(x2), r3(z1)], [r3(x2), r3(z2)], [r3(x1), r3(z2)]], ...extra }); };
  const Wl = (a, b, level, opts = {}) => { const w = { id: uid(), a: a.map(r3), b: b.map(r3), level, openings: [], ...opts }; walls.push(w); return w; };
  // place an opening on wall w at the point closest to (x, z)
  const open = (w, type, x, z, width, extra = {}) => {
    const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], len = Math.hypot(dx, dz), d = ((x - w.a[0]) * dx + (z - w.a[1]) * dz) / len;
    w.openings.push({ id: uid(), type, d: r3(clamp(d, width / 2 + 0.1, len - width / 2 - 0.1)), w: width, ...extra });
  };
  const wallAt = (level, x, z) => walls.find(w => w.level === level && Math.abs((w.b[0] - w.a[0]) * (z - w.a[1]) - (w.b[1] - w.a[1]) * (x - w.a[0])) / Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) < 0.05
    && x >= Math.min(w.a[0], w.b[0]) - 0.05 && x <= Math.max(w.a[0], w.b[0]) + 0.05 && z >= Math.min(w.a[1], w.b[1]) - 0.05 && z <= Math.max(w.a[1], w.b[1]) + 0.05);
  const door = (level, x, z, width = 0.85) => { const w = wallAt(level, x, z); if (w) open(w, 'door', x, z, width); };

  const nf = S.floors, base = S.stilts ? 1 : 0, levels = base + nf;
  const fin = l => S.fin[Math.min(l, S.fin.length - 1)], col = l => S.col[Math.min(l, S.col.length - 1)];
  const winKind = l => Array.isArray(S.win) ? S.win[Math.min(l, S.win.length - 1)] : S.win;
  const bedMat = S.bed || S.floor;

  // ---------------- footprint blocks (split-level = a 1-storey wing + a 2-storey wing)
  const W = S.w, D = S.d, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
  const blocks = S.split
    ? [{ x0: X0, x1: X0 + 9.5, z0: Z0, z1: Z1, floors: 2 }, { x0: X0 + 9.5, x1: X1, z0: Z0 + 1, z1: Z1 - 0.5, floors: 1, noLeft: true }]
    : [{ x0: X0, x1: X1, z0: Z0, z1: Z1, floors: nf }];

  for (const bk of blocks) {
    const nu = S.units || 1, uw = (bk.x1 - bk.x0) / nu;
    for (let k = 0; k < bk.floors; k++) {
      const lv = base + k, finish = fin(k), color = col(k);
      const wopt = u => ({ finish, color: S.unitColors ? S.unitColors[u % S.unitColors.length] : color });
      // perimeter (front = +z), split per unit so each unit can have its own colour
      for (let u = 0; u < nu; u++) {
        const ux0 = bk.x0 + u * uw, ux1 = ux0 + uw;
        perim.push(Wl([ux0, bk.z0], [ux1, bk.z0], lv, wopt(u)), Wl([ux1, bk.z1], [ux0, bk.z1], lv, wopt(u)));
      }
      perim.push(Wl([bk.x1, bk.z0], [bk.x1, bk.z1], lv, wopt(nu - 1)));
      if (!bk.noLeft) perim.push(Wl([bk.x0, bk.z1], [bk.x0, bk.z0], lv, wopt(0)));
      for (let u = 1; u < nu; u++) { const x = bk.x0 + u * uw; Wl([x, bk.z0], [x, bk.z1], lv, { finish, color }); } // party walls
      for (let u = 0; u < nu; u++) layoutUnit({ x0: bk.x0 + u * uw, x1: bk.x0 + (u + 1) * uw, z0: bk.z0, z1: bk.z1 }, k, lv, bk.floors);
    }
  }
  if (S.split) door(base, X0 + 9.5, Z1 - 1.0, 0.8); // link the two wings

  function layoutUnit(U, k, lv, floorsHere) {
    const uw = U.x1 - U.x0, ud = U.z1 - U.z0, t = WALL_T / 2;
    const inner = { x0: U.x0 + t, x1: U.x1 - t, z0: U.z0 + t, z1: U.z1 - t };
    const multi = floorsHere > 1, ground = k === 0, cx = (U.x0 + U.x1) / 2;
    if (S.program === 'tiny') return tinyRoom(inner, lv, ground);
    if (S.program === 'linear') return linear(U, inner, lv);
    let Db = clamp(ud * 0.45, 3, 4.6); if (multi) Db = clamp(Math.min(Db, ud - 5.6), 3, 4.6);
    const zp = U.z0 + Db;                 // partition between back rooms and front zone
    const stairX = U.x0 + t + 0.55, holeX = U.x0 + 1.25, landZ = zp + 1.0, sTop = landZ, sBot = sTop + 4.32;
    if (ground) door(lv, cx, U.z1, S.id === 'mansion' ? 1.6 : 1.0);

    if (multi && ground) {
      // ground floor of a multi-storey unit: open living/dining/kitchen, a powder room and the stairs
      const bathX = U.x1 - 2.3;
      Wl([bathX, U.z0], [bathX, U.z0 + 2.8], lv, { finish: 'tiles' }); Wl([bathX, U.z0 + 2.8], [U.x1, U.z0 + 2.8], lv, { finish: 'tiles' });
      door(lv, bathX + 0.65, U.z0 + 2.8, 0.75);
      F(bathX, U.z0, U.x1, U.z0 + 2.8, 'tile', lv);
      F(U.x0, U.z0, bathX, zp, S.floor, lv); F(bathX, U.z0 + 2.8, U.x1, zp, S.floor, lv);
      F(U.x0, zp, U.x1, sTop, S.floor, lv); F(holeX, sTop, U.x1, U.z1, S.floor, lv, { noCeil: !!S.loft }); F(U.x0, sTop, holeX, U.z1, S.floor, lv, { noCeil: true });
      bath({ x0: bathX + t, x1: inner.x1, z0: inner.z0, z1: U.z0 + 2.8 - t }, lv, true);
      kitchenBack({ x0: inner.x0, x1: bathX - t, z0: inner.z0, z1: zp }, lv);
      I('stairs', stairX, (sTop + sBot) / 2, 0, lv, { color: S.rail === undefined ? '#8b6a4a' : '#6b4a32' });
      living({ x0: holeX + 0.2, x1: inner.x1, z0: zp + 0.3, z1: inner.z1 }, lv);
      if (S.loft) for (let x = holeX + 1.0; x < U.x1 - 0.5; x += 2) I('railing', Math.min(x, U.x1 - 1.1), landZ, 0, lv + 1);
      return;
    }
    if (multi && S.loft) {
      // mezzanine: open sleeping loft over the back zone + walkway, no partition walls
      F(U.x0, U.z0, U.x1, zp, bedMat, lv); F(U.x0, zp, U.x1, landZ, bedMat, lv);
      bedroom({ x0: inner.x0 + 0.2, x1: inner.x1, z0: inner.z0, z1: zp }, lv, 'back', false);
      I('desk', U.x1 - 1.0, zp - 0.5, P, lv);
      return;
    }
    // ---- standard floor: back rooms (bedrooms + bath) behind a partition, front zone in front
    Wl([U.x0, zp], [U.x1, zp], lv);
    const bathW = 2.3, rest = uw - bathW, nb = clamp(Math.floor(rest / 3.2), 1, 4), rw = rest / nb;
    for (let i = 0; i < nb; i++) {
      const rx0 = U.x0 + i * rw, rx1 = rx0 + rw;
      if (i > 0) Wl([rx0, U.z0], [rx0, zp], lv);
      door(lv, rx1 - 0.7, zp);
      F(rx0, U.z0, rx1, zp, bedMat, lv);
      bedroom({ x0: rx0 + t, x1: rx1 - t, z0: inner.z0, z1: zp - t }, lv, 'back', true);
    }
    const bx0 = U.x0 + rest;
    Wl([bx0, U.z0], [bx0, zp], lv, { finish: 'tiles' });
    door(lv, bx0 + 0.6, zp, 0.75);
    F(bx0, U.z0, U.x1, zp, 'marble', lv);
    bath({ x0: bx0 + t, x1: inner.x1, z0: inner.z0, z1: zp - t }, lv);
    if (multi) {
      // upper floor: landing corridor, family hall over the stairs, master bedroom at the front
      F(U.x0, zp, U.x1, landZ, bedMat, lv);
      const xm = U.x0 + Math.max(4.2, uw * 0.45), master = U.x1 - xm >= 3.4;
      const hx1 = master ? xm : U.x1;
      F(holeX, landZ, hx1, U.z1, bedMat, lv);
      if (k < floorsHere - 1) I('stairs', stairX, (sTop + sBot) / 2, 0, lv);
      I('railing', holeX + 0.06, (landZ + U.z1) / 2, P / 2, lv, { scale: [Math.min(2, (U.z1 - landZ - 0.3) / 2), 1, 1] });
      if (hx1 - holeX > 2.6) { I('sofa', (holeX + hx1) / 2 + 0.2, U.z1 - 0.75, P, lv); I('rug', (holeX + hx1) / 2 + 0.2, U.z1 - 1.7, 0, lv); I('ceilingLamp', (holeX + hx1) / 2, (landZ + U.z1) / 2, 0, lv); }
      else I('shelf', hx1 - 0.6, U.z1 - 0.25, P, lv);
      if (master) {
        Wl([xm, landZ], [xm, U.z1], lv); Wl([xm, landZ], [U.x1, landZ], lv);
        door(lv, xm + 0.75, landZ);
        F(xm, landZ, U.x1, U.z1, bedMat, lv);
        bedroom({ x0: xm + t, x1: inner.x1, z0: landZ + t, z1: inner.z1 }, lv, 'front', true);
      }
    } else {
      // single-storey: open living + kitchen/dining at the front
      const fz0 = zp + t, half = (U.x0 + U.x1) / 2, fd = inner.z1 - fz0;
      F(U.x0, zp, U.x1, U.z1, S.floor, lv);
      if (uw >= 8) { living({ x0: inner.x0, x1: half - 0.6, z0: fz0, z1: inner.z1 }, lv); kitchenFront({ x0: half + 0.6, x1: inner.x1, z0: fz0, z1: inner.z1 }, lv); }
      else if (fd >= 5) { kitchenFront({ x0: inner.x0, x1: inner.x1, z0: fz0, z1: fz0 + fd / 2 }, lv); living({ x0: inner.x0, x1: inner.x1, z0: fz0 + fd / 2, z1: inner.z1 }, lv); }
      else living({ x0: inner.x0, x1: inner.x1, z0: fz0, z1: inner.z1 }, lv);
    }
  }

  // ---------------- rooms
  function living(r, lv) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cz = (r.z0 + r.z1) / 2;
    if (w >= 4.2 && d >= 2.6) {
      I('tv', r.x0 + 0.3, cz, P / 2, lv); I('rug', r.x0 + 1.85, cz, P / 2, lv); I('coffee', r.x0 + 1.85, cz, P / 2, lv); I('sofa', r.x0 + 3.35, cz, -P / 2, lv);
      if (d >= 3.8) I('armchair', r.x0 + 1.85, r.z1 - 0.7, P, lv);
      I('ceilingLamp', r.x0 + 1.85, cz, 0, lv);
      if (w >= 4.8) I('plant', r.x1 - 0.6, r.z1 - 0.6, 0, lv); else I('lamp', r.x0 + 3.35, r.z0 + 0.3, 0, lv);
    } else {
      I('sofa', (r.x0 + r.x1) / 2, r.z0 + 0.55, 0, lv); I('coffee', (r.x0 + r.x1) / 2, r.z0 + 1.55, 0, lv); I('ceilingLamp', (r.x0 + r.x1) / 2, cz, 0, lv);
    }
  }
  function kitchenFront(r, lv) {
    const w = r.x1 - r.x0, cz = (r.z0 + r.z1) / 2;
    I('kitchen', r.x1 - 0.33, r.z0 + 1.35, -P / 2, lv);
    if (r.z0 + 3.0 < r.z1) I('fridge', r.x1 - 0.38, r.z0 + 3.0, -P / 2, lv);
    const dx = r.x0 + Math.max(1.0, (w - 0.8) / 2), dz = Math.min(cz + 0.3, r.z1 - 1.0);
    if (w >= 2.6) { I('dining', dx, dz, 0, lv); for (const s of [-1, 1]) { I('chair', dx + s * 0.4, dz - 0.65, 0, lv); I('chair', dx + s * 0.4, dz + 0.65, P, lv); } I('ceilingLamp', dx, dz, 0, lv); }
  }
  function kitchenBack(r, lv) {
    const w = r.x1 - r.x0;
    I('kitchen', r.x0 + 1.3, r.z0 + 0.33, 0, lv);
    if (w >= 3.4) I('fridge', r.x0 + 2.95, r.z0 + 0.38, 0, lv);
    const dx = Math.min(r.x0 + 1.9, r.x1 - 1.0), dz = r.z0 + 2.2;
    if (r.z1 - r.z0 >= 3.0) { I('dining', dx, dz, 0, lv); for (const s of [-1, 1]) { I('chair', dx + s * 0.4, dz - 0.65, 0, lv); I('chair', dx + s * 0.4, dz + 0.65, P, lv); } I('ceilingLamp', dx, dz, 0, lv); }
  }
  function bedroom(r, lv, head, wardrobe) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2;
    const bz = head === 'back' ? r.z0 + 1.15 : r.z1 - 1.15, rot = head === 'back' ? 0 : P, nz = head === 'back' ? r.z0 + 0.25 : r.z1 - 0.25;
    const bxc = w >= 3.6 && wardrobe ? cx + 0.3 : cx;
    I('bed', bxc, bz, rot, lv);
    if (w >= 2.9) { I('nightstand', bxc - 1.15, nz, rot, lv); I('nightstand', bxc + 1.15, nz, rot, lv); }
    if (wardrobe && d >= 3.2) { if (head === 'back') I('wardrobe', r.x0 + 0.32, r.z1 - 0.8, P / 2, lv); else I('wardrobe', r.x1 - 0.32, r.z0 + 0.8, -P / 2, lv); }
    I('ceilingLamp', cx, (r.z0 + r.z1) / 2, 0, lv);
  }
  function bath(r, lv, powder) {
    const w = r.x1 - r.x0;
    if (!powder) I('shower', r.x0 + 0.47, r.z0 + 0.47, 0, lv);
    I('sink', powder ? r.x0 + 0.5 : Math.min(r.x0 + 1.45, r.x1 - 0.45), r.z0 + 0.27, 0, lv);
    I('toilet', r.x1 - 0.42, r.z0 + (powder ? 0.6 : 1.35), -P / 2, lv);
    if (w > 2.4 && !powder) I('mirror', r.x0 + 1.45, r.z0 + 0.02, 0, lv);
  }
  function tinyRoom(r, lv) {
    // a single airy room (kubo): sleeping mat/bed, small table, a corner "banyo"
    const cx = (r.x0 + r.x1) / 2;
    door(lv, cx, r.z1 + WALL_T / 2, 0.9);
    F(r.x0 - WALL_T / 2, r.z0 - WALL_T / 2, r.x1 + WALL_T / 2, r.z1 + WALL_T / 2, S.floor, lv);
    I('bed', r.x0 + 0.95, r.z0 + 1.15, 0, lv, { color: '#c9b79c' });
    I('roundTable', r.x1 - 1.1, r.z1 - 1.2, 0, lv); I('chair', r.x1 - 1.75, r.z1 - 1.2, -P / 2, lv); I('chair', r.x1 - 0.5, r.z1 - 1.2, P / 2, lv);
    I('shelf', r.x1 - 0.7, r.z0 + 0.2, 0, lv); I('rug', cx, (r.z0 + r.z1) / 2 + 0.3, 0, lv, { color: '#b9a27a' });
  }
  function linear(U, r, lv) {
    // long, narrow plan (container / tiny house): bedroom | bath | living-kitchen
    const t = WALL_T / 2, bw = clamp((U.x1 - U.x0) * 0.27, 2.6, 3.4), b1 = U.x0 + bw, b2 = b1 + 2.3;
    Wl([b1, U.z0], [b1, U.z1], lv); Wl([b2, U.z0], [b2, U.z1], lv, { finish: 'tiles' });
    door(lv, b1, U.z1 - 0.65, 0.8); door(lv, b2, U.z1 - 0.65, 0.75);
    F(U.x0, U.z0, b1, U.z1, S.bed || S.floor, lv); F(b1, U.z0, b2, U.z1, 'tile', lv); F(b2, U.z0, U.x1, U.z1, S.floor, lv);
    I('bed', (U.x0 + b1) / 2, r.z0 + 1.15, 0, lv); if (bw > 2.9) I('nightstand', U.x0 + 0.35, r.z0 + 0.25, 0, lv);
    I('ceilingLamp', (U.x0 + b1) / 2, (U.z0 + U.z1) / 2, 0, lv);
    I('shower', b1 + t + 0.47, r.z0 + 0.47, 0, lv); I('toilet', b2 - t - 0.42, r.z0 + 0.7, -P / 2, lv); I('sink', b1 + t + 0.5, r.z1 - 0.28, P, lv);
    const lx0 = b2 + t, lx1 = r.x1;
    const kw = Math.min(1, (lx1 - lx0 - 0.1) / 2.44); I('kitchen', lx1 - 1.22 * kw - 0.05, r.z0 + 0.33, 0, lv, { scale: [kw, 1, 1] });
    if (lx1 - lx0 > 4.6) { I('fridge', lx1 - 3.0, r.z0 + 0.38, 0, lv); }
    I('sofa', lx0 + 1.3, r.z1 - 0.5, P, lv); I('coffee', lx0 + 1.3, r.z1 - 1.45, 0, lv);
    if (lx1 - lx0 > 4) { I('roundTable', lx1 - 0.9, r.z1 - 1.0, 0, lv); I('chair', lx1 - 1.55, r.z1 - 1.0, -P / 2, lv); }
    I('ceilingLamp', (lx0 + lx1) / 2, (U.z0 + U.z1) / 2, 0, lv);
    door(lv, (lx0 + lx1) / 2 + 0.6, U.z1, 1.0);
  }

  // ---------------- windows on every perimeter wall (skip corners, joints and doors)
  const joints = w => {
    const out = [];
    for (const o of walls) if (o !== w && o.level === w.level) for (const p of [o.a, o.b]) {
      const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], len = Math.hypot(dx, dz), cr = Math.abs(dx * (p[1] - w.a[1]) - dz * (p[0] - w.a[0])) / len;
      if (cr < 0.05) { const d = ((p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dz) / len; if (d > 0.1 && d < len - 0.1) out.push(d); }
    }
    return out;
  };
  for (const w of perim) {
    const len = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), kind = winKind(w.level - base), js = joints(w);
    const spec = { small: [1.0, {}], normal: [1.4, {}], big: [2.0, {}], tall: [1.1, { sill: 0.5, top: 2.3 }], full: [2.4, { sill: 0.12, top: 2.4 }], capiz: [1.6, { kind: 'capiz', sill: 0.7, top: 2.3 }] }[kind] || [1.4, {}];
    const extra = { ...spec[1] }; if (S.wkind && !extra.kind) extra.kind = S.wkind;
    // a big glass wall on the garden side for full-glass styles
    let ww = spec[0], n = Math.max(1, Math.floor(len / (ww + 1.4)));
    const isFront = Math.abs(w.a[1] - w.b[1]) < 0.01 && w.a[0] > w.b[0];
    for (let i = 0; i < n; i++) {
      const d = len * (i + 0.5) / n, s = d - ww / 2, e = d + ww / 2;
      if (s < 0.5 || e > len - 0.5) continue;
      if (js.some(j => j > s - 0.45 && j < e + 0.45)) continue;
      if (w.openings.some(o => o.d + o.w / 2 > s - 0.35 && o.d - o.w / 2 < e + 0.35)) continue;
      w.openings.push({ id: uid(), type: 'window', d: r3(d), w: ww, ...extra });
    }
    if (isFront && !w.openings.length && len > 2.2) w.openings.push({ id: uid(), type: 'window', d: r3(len / 2), w: Math.min(1.4, len - 1), ...extra });
  }

  // ---------------- outside: stilts, porch, garden
  const cx0 = (X0 + X1) / 2;
  let pathZ = Z1;
  if (S.stilts) {
    const vz = Z1 + 1.8;
    for (let x = X0 + 0.1; x <= X1 - 0.09; x += (W - 0.2) / Math.max(1, Math.round((W - 0.2) / 2.8))) for (const z of [Z0 + 0.1, (Z0 + Z1) / 2, Z1 - 0.1, vz - 0.1]) I('post', x, z, 0, 0, { color: S.post || '#6b4a32' });
    F(X0, Z1, X1, vz, S.floor, base, { noCeil: true, canopy: false });
    for (let x = X0 + 1; x < X1; x += 2) if (Math.abs(x - cx0) > 1.3) I('railing', Math.min(x, X1 - 1), vz - 0.05, 0, base, { color: S.rail || '#6b4a32' });
    for (const sx of [X0, X1]) I('railing', sx + 0.05, (Z1 + vz) / 2, P / 2, base, { color: S.rail || '#6b4a32', scale: [0.85, 1, 1] });
    I('stairs', cx0, vz + 2.18, 0, 0, { color: S.post || '#6b4a32' });
    pathZ = vz + 4.4;
  } else if (S.porch) {
    const pz = Z1 + 2.2, px0 = X0, px1 = S.turret ? X1 - 1.6 : X1;
    F(px0, Z1, px1, pz, S.porch === 'posts' ? 'walnut' : 'tile', 0, { noCeil: true, canopy: true });
    const n = Math.max(2, Math.round((px1 - px0) / 2.6));
    for (let i = 0; i <= n; i++) I(S.porch === 'posts' ? 'post' : 'column', px0 + 0.2 + (px1 - px0 - 0.4) * i / n, pz - 0.2, 0, 0, { color: S.porch === 'posts' ? '#f2efe9' : '#f2efe9', scale: S.porch === 'posts' ? [1, WALL_H / 2.9, 1] : [1, 1, 1] });
    pathZ = pz;
  }
  if (S.turret) I('turret', X1 + 0.2, Z1 + 0.2, 0, 0, { color: S.col[0] });

  // front path to the "gate"
  const doorX = S.program === 'linear' ? null : cx0;
  if (doorX !== null && !S.units) for (let z = pathZ + 1; z < pathZ + 5; z += 2) I('path', doorX, z, 0, 0);
  if (S.units) for (let u = 0; u < S.units; u++) { const x = X0 + (u + 0.5) * W / S.units; I('path', x, Z1 + 1, 0, 0); I('path', x, Z1 + 3, 0, 0); }

  if (S.pool) { I('pool', cx0 + 2, Z0 - 4, P / 2, 0); I('deck', cx0 - 3.5, Z0 - 3.5, 0, 0); I('patioSet', cx0 - 3.5, Z0 - 3.5, 0, 0); }
  else if (S.deck) { I('deck', cx0 - 2, Z0 - 2.0, 0, 0); I('patioSet', cx0 - 2, Z0 - 2.0, 0, 0); }

  const G = S.garden, fx = X1 + 3.5, fx0 = X0 - 3.5;
  const front = (type, n, extra = {}) => { for (let i = 0; i < n; i++) { const x = X0 + 0.8 + (W - 1.6) * (i + 0.5) / n; if (Math.abs(x - cx0) > 1.4) I(type, x, (S.porch ? pathZ : S.stilts ? Z1 + 2.4 : Z1) + 0.9, 0, 0, extra); } };
  if (G === 'tropical' || G === 'beach') { I('palm', fx0, Z1 + 1.5); I('palm', fx + 0.5, Z0 + 1); I('palm', fx, Z1 + 3); if (G === 'tropical') { front('bush', 4); I('plant', cx0 + 1.4, (S.porch ? pathZ : Z1) + 0.8); I('gardenLamp', cx0 - 1.2, pathZ + 2.2); } else I('palm', fx0 - 2, Z0 - 2); }
  if (G === 'zen') { I('pond', fx0 + 0.5, Z1 + 2.5); I('bamboo', fx0 - 1, Z0 + 1); I('bamboo', fx + 0.3, Z0 + 0.5); I('lantern', fx0 + 2.3, Z1 + 1.4); I('lantern', cx0 + 1.6, Z1 + 1.2); front('bush', 3); I('tree', fx + 1, Z1 + 3, 0, 0, { color: '#7a3b31' }); }
  if (G === 'lush' || G === 'cottage' || G === 'formal') { I('tree', fx0 - 1, Z0 + 2); I('tree', fx + 1, Z1 + 3); front(G === 'formal' ? 'planter' : 'bush', G === 'formal' ? 4 : 5); I('gardenLamp', cx0 - 1.2, pathZ + 2.2); I('gardenLamp', cx0 + 1.2, pathZ + 2.2); if (G === 'cottage') { I('bench', fx0 + 0.5, Z1 + 2, P / 2); I('planter', cx0 + 1.6, Z1 + 1.1); } }
  if (G === 'forest') for (let i = 0; i < 9; i++) { const a = i / 9 * P * 2 + 0.3, rr = Math.max(W, D) / 2 + 4 + (i % 3) * 2; I('tree', Math.cos(a) * rr, Math.sin(a) * rr, 0, 0, { color: i % 2 ? '#2f5a2a' : '#3f6f32' }); }
  if (G === 'farm') { I('tree', fx0 - 2, Z0); I('tree', fx + 2, Z0 + 2); I('bench', fx0 + 0.5, Z1 + 2.5, P / 2); front('bush', 3); }
  if (G === 'minimal') { front('bush', 2); I('tree', fx + 0.5, Z1 + 2.5); }
  if (G === 'eco') { for (let i = 0; i < 4; i++) I('solar', fx0 - 0.5 + (i % 2) * 2, Z0 + 1 + Math.floor(i / 2) * 2.2, P, 0); I('tank', fx + 0.6, Z0 + 1, 0, 0); I('tank', fx + 0.6, Z0 + 2.5, 0, 0, { color: '#dcdcd6' }); I('tree', fx + 2, Z1 + 3); front('planter', 3); }

  if (S.fence) {
    const m = 4.5, fx1 = X1 + m, fxa = X0 - m, fz1 = Math.max(pathZ, Z1) + 4.5, fz0 = Z0 - (S.pool ? 8 : 4);
    for (let x = fxa + 1; x <= fx1 - 1; x += 2) { if (Math.abs(x - cx0) > 1.5 || S.units) I('fence', x, fz1, 0); I('fence', x, fz0, 0); }
    for (let z = fz0 + 1; z <= fz1 - 1; z += 2) { I('fence', fxa, z, P / 2); I('fence', fx1, z, P / 2); }
  }

  const levelsUsed = Math.max(levels, 1);
  return {
    ...DEFAULTS, walls, floors, items, levels: levelsUsed, level: levelsUsed - 1,
    roofShape: S.roof, roofStyle: S.rmat, roofPitch: S.pitch || ({ gable: 27, hip: 24, steep: 45, aframe: 60, shed: 10 }[S.roof] || 27),
    wallFinish: S.fin[0], wallColor: S.col[0], styleId: S.id,
  };
}
