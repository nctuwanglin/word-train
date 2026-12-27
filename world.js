// 3D 玩具小鎮（Three.js）。app.js 只透過最後的 window.world 使用它；載入失敗時網站會自動留在 2D 版。
import * as T from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const { sin, cos, PI, min, max, abs } = Math, TAU = PI * 2, R = 22, SITE = 16.2; // R：軌道半徑；SITE：車站地標半徑
const HQ = /[?&]hq/.test(location.search); // 測試用：不自動降畫質
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let seed = 7; const rand = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };

/* ---------- 積木：把很多小形狀合併成一個模型，減少繪圖次數 ---------- */
class Kit {
  constructor() { this.parts = {}; this.base = new T.Matrix4(); }
  at(x, y, z, ry, s, fn) { const old = this.base.clone(); this.base.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))); fn(); this.base = old; }
  add(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = 1, kind = 'toy', dark = .78) {
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s)).premultiply(this.base);
    (this.parts[kind] ||= []).push({ geo, m, color, dark }); return this;
  }
  build(kind) {
    const list = this.parts[kind]; let nv = 0, ni = 0;
    for (const { geo } of list) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni), v = new T.Vector3(), n3 = new T.Matrix3(), c = new T.Color(); let o = 0, k = 0;
    for (const { geo, m, color, dark } of list) {
      const p = geo.attributes.position, n = geo.attributes.normal, gc = geo.attributes.color; n3.getNormalMatrix(m); geo.computeBoundingBox();
      const lo = geo.boundingBox.min.y, hi = geo.boundingBox.max.y - lo || 1; if (color != null) c.set(color);
      for (let i = 0; i < p.count; i++) {
        const j = (o + i) * 3, f = mix(dark, 1.04, (p.getY(i) - lo) / hi); // 下緣稍暗，像柔和的環境陰影
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, j); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize().toArray(N, j);
        if (color == null) { C[j] = gc.getX(i); C[j + 1] = gc.getY(i); C[j + 2] = gc.getZ(i); } else { C[j] = c.r * f; C[j + 1] = c.g * f; C[j + 2] = c.b * f; }
      }
      if (geo.index) for (let i = 0; i < geo.index.count; i++) I[k++] = geo.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[k++] = o + i;
      o += p.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1));
    return g;
  }
  group(cast = true) { const g = new T.Group(); for (const k in this.parts) { const m = new T.Mesh(this.build(k), MAT[k]); m.castShadow = cast; m.receiveShadow = true; g.add(m); } return g; }
}
const MAT = {
  toy: new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, envMapIntensity: .55 }),
  matte: new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .35 }),
  gold: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .2, envMapIntensity: .9, emissive: 0xffa800, emissiveIntensity: .07 }),
  glow: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: 0xffc860, emissiveIntensity: 0 })
};
const SPH = new T.SphereGeometry(1, 24, 16), BALL = new T.SphereGeometry(1, 14, 10), CONE = new T.ConeGeometry(1, 1, 24);
const cyl = (a, b, h, n = 28) => new T.CylinderGeometry(a, b, h, n), box = (w, h, d, r = .12) => new RoundedBoxGeometry(w, h, d, 3, r), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);
const lathe = (pts, n = 28) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), ring = (r, t, arc = TAU, n = 40) => new T.TorusGeometry(r, t, 10, n, arc);
function prism(w, h, d) { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return g; }
function starGeo(r = 1, d = .28) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? r * .56 : r; s[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .16 * r, bevelThickness: .16, bevelSegments: 5 }); g.translate(0, 0, -d / 2); return g; }
function heartGeo() { const s = new T.Shape(); s.moveTo(0, -1); s.bezierCurveTo(-.5, -.5, -1.2, -.1, -1.1, .45); s.bezierCurveTo(-1, 1.1, -.2, 1.1, 0, .5); s.bezierCurveTo(.2, 1.1, 1, 1.1, 1.1, .45); s.bezierCurveTo(1.2, -.1, .5, -.5, 0, -1); const g = new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .14, bevelThickness: .16, bevelSegments: 5, curveSegments: 14 }); g.translate(0, 0, -.15); return g; }
const GLYPH = { ...STROKES, 1: ['M42 30L60 10V100'], 2: ['M30 34C30 0 90 0 90 36C90 60 42 78 30 100H92'], 3: ['M32 20C50 2 90 8 86 34C84 50 66 54 56 54C74 54 94 62 90 80C84 106 44 106 30 86'] };
function glyph(k, c, color, x, y, z, h, t = .13) { // 沿筆畫做圓管，得到圓潤的立體字
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), f = h / 90;
  for (const d of GLYPH[c]) { e.setAttribute('d', d); const L = e.getTotalLength(), pts = []; for (let i = 0, n = Math.ceil(L / 5); i <= n; i++) { const q = e.getPointAtLength(L * i / n); pts.push(new T.Vector3((q.x - 60) * f, (100 - q.y) * f, 0)); }
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 2, h * t, 12), color, [x, y, z], [0, 0, 0], 1, 'toy', .86);
    for (const q of [pts[0], pts.at(-1)]) k.add(BALL, color, [x + q.x, y + q.y, z], [0, 0, 0], h * t, 'toy', .95); }
}

/* ---------- 角色與建築 ---------- */
const WOOD = '#a8714a', GOLD = '#ffc53d', NAVY = '#2d3563', CREAM = '#fff4df', RED = '#ef3f45';
const eyes = (k, x, y, z, r = .1) => { for (const s of [-1, 1]) { k.add(BALL, '#1e2036', [s * x, y, z], [0, 0, 0], [r, r * 1.25, r * .7]); k.add(BALL, '#fff', [s * x + r * .3, y + r * .5, z + r * .6], [0, 0, 0], r * .32); } };
function bear(k) {
  k.add(SPH, '#a9683f', [0, 1.05, 0], [0, 0, 0], [1.05, 1.1, .95]).add(SPH, '#f3cf9f', [0, 1, .42], [0, 0, 0], [.7, .78, .6]);
  k.add(SPH, '#b87547', [0, 2.55, .1], [0, 0, 0], [1.05, .95, .95]).add(SPH, '#f3cf9f', [0, 2.3, .85], [0, 0, 0], [.46, .36, .32]).add(BALL, '#3a2430', [0, 2.45, 1.14], [0, 0, 0], [.17, .12, .1]);
  eyes(k, .38, 2.72, .96, .11);
  for (const s of [-1, 1]) k.add(SPH, '#a9683f', [s * .78, 3.3, 0], [0, 0, 0], [.38, .38, .24]).add(BALL, '#f3cf9f', [s * .78, 3.3, .16], [0, 0, 0], [.22, .22, .14]).add(cap(.27, .55), '#a9683f', [s * 1, 1.45, .35], [.7, 0, s * .8]).add(SPH, '#a9683f', [s * .62, .3, .85], [0, 0, 0], [.36, .36, .5]).add(BALL, '#ffb0a0', [s * .66, 2.38, .82], [0, 0, 0], [.15, .1, .08]);
}
function duck(k) {
  k.add(SPH, '#ffd84a', [0, .42, 0], [0, 0, 0], [.62, .45, .85]).add(SPH, '#ffd84a', [0, 1.05, .5], [0, 0, 0], .42).add(SPH, '#ff9330', [0, .98, .95], [0, 0, 0], [.22, .09, .24]).add(CONE, '#ffd84a', [0, .7, -.8], [-1, 0, 0], [.28, .6, .2]); eyes(k, .2, 1.18, .82, .06);
}
function kid(k) {
  for (const s of [-1, 1]) k.add(cap(.27, .7), '#3f78d8', [s * .35, .85, 0]).add(SPH, RED, [s * .37, .2, .14], [0, 0, 0], [.32, .22, .48]);
  k.add(box(1.35, 1.5, .9, .4), '#ffcf3b', [0, 2.05, 0]).add(cap(.22, .75), '#ffcf3b', [-.95, 2.1, 0], [0, 0, -.5]).add(cap(.22, .75), '#ffcf3b', [.98, 2.95, 0], [0, 0, -.55]).add(SPH, '#ffd5b8', [1.35, 3.6, 0], [0, 0, 0], .3).add(SPH, '#ffd5b8', [-1.25, 1.55, 0], [0, 0, 0], .28);
  for (let i = -2; i < 3; i++) k.add(cap(.075, .2), '#ffd5b8', [1.4 + i * .13, 3.93 - abs(i) * .05, 0], [0, 0, -i * .28]);
  k.add(SPH, '#ffd5b8', [0, 3.6, 0], [0, 0, 0], [.95, .9, .88]).add(SPH, '#4a2c2a', [0, 3.82, -.14], [0, 0, 0], [1.02, .86, .9]).add(SPH, '#ffd5b8', [0, 3.48, .2], [0, 0, 0], [.86, .76, .76]); eyes(k, .32, 3.62, .9, .1);
  k.add(ring(.2, .045, PI, 14), '#c8424f', [0, 3.32, .93], [0, 0, PI]); for (const s of [-1, 1]) k.add(BALL, '#ff9d9d', [s * .54, 3.36, .77], [0, 0, 0], [.14, .09, .07]).add(SPH, '#4a2c2a', [s * 1.05, 3.6, -.1], [0, 0, 0], [.34, .42, .34]).add(BALL, RED, [s * .9, 3.82, .05], [0, 0, 0], .15);
}
function house(k, w, h, wall, roof, windows = true) {
  k.add(box(w, h, w * .85, .14), wall, [0, h / 2, 0], [0, 0, 0], 1, 'matte', .85).add(prism(w + .5, w * .52, w * .85 + .4), roof, [0, h, 0]).add(box(w * .26, h * .52, .14, .06), WOOD, [0, h * .27, w * .43]).add(BALL, GOLD, [w * .08, h * .27, w * .47], [0, 0, 0], .05);
  if (windows) for (const s of [-1, 1]) k.add(box(w * .23, w * .23, .1, .05), '#fff', [s * w * .3, h * .56, w * .425]).add(box(w * .17, w * .17, .1, .04), '#8fdcff', [s * w * .3, h * .56, w * .445], [0, 0, 0], 1, 'glow');
  k.add(box(w * .16, w * .5, w * .16, .05), '#d9745e', [w * .28, h + w * .34, -w * .1]);
}
const berry = lathe([[0, 0], [.2, .06], [.42, .3], [.52, .6], [.4, .84], [0, .92]], 18);
const strawberry = (k, x, y, z, s) => { k.add(berry, '#f0334a', [x, y, z], [0, 0, 0], s); for (let i = 0; i < 5; i++) k.add(CONE, '#4cb64f', [x + sin(i * TAU / 5) * .17 * s, y + .92 * s, z + cos(i * TAU / 5) * .17 * s], [cos(i * TAU / 5) * 1.2, 0, -sin(i * TAU / 5) * 1.2], [.13 * s, .42 * s, .07 * s]); };
const cloudPuff = (k, x, y, z, s, kind = 'matte') => [[0, 0, 0, 1], [-1, -.16, .1, .72], [1.05, -.12, 0, .78], [.45, .42, -.1, .74], [-.45, .3, .1, .66]].forEach(([a, b, c, r]) => k.add(SPH, '#fff', [x + a * s, y + b * s, z + c * s], [0, 0, 0], r * s, kind, .9));

const LANDMARK = {
  album(k) { house(k, 3.6, 2.3, '#ffe3ef', '#ff6fa8'); for (let i = 0; i < 7; i++) k.add(cyl(.27, .27, .95, 12), i % 2 ? '#fff' : '#ff5b8f', [-1.62 + i * .54, 1.85, 1.85], [1.1, 0, 0]); k.add(starGeo(.95), GOLD, [0, 5.05, .3], [0, 0, 0], 1, 'gold', .9); },
  abc(k) { glyph(k, 'A', '#f0464b', -1.95, .35, 0, 2.6); glyph(k, 'B', '#ffb21f', .1, .35, -.2, 3.2); glyph(k, 'C', '#3a97ee', 2.1, .35, 0, 2.6); },
  book(k) { // 兩本疊起來的書，上面立著一本打開的書
    for (const [y, c, w, a] of [[.2, '#ee5a5a', 5, .1], [1.05, '#ffc02e', 4.5, -.12]]) k.at(0, y, 0, a, 1, () => k.add(box(w, .15, 3.1, .07), c, [0, .08, 0]).add(box(w - .25, .56, 2.85, .06), '#fffaf0', [.05, .42, 0], [0, 0, 0], 1, 'matte', .85).add(box(w, .15, 3.1, .07), c, [0, .76, 0]).add(box(.18, .8, 3.1, .08), c, [-w / 2 + .06, .42, 0]));
    for (const s of [-1, 1]) k.at(s * 1.1, 1.9, .1, -s * .32, 1, () => { k.add(box(2.35, 2.95, .16, .07), '#2f7fe0', [0, 1.48, -.16]).add(box(2.15, 2.75, .26, .08), '#fffdf5', [0, 1.5, 0], [0, 0, 0], 1, 'matte', .92); for (let i = 0; i < 3; i++) k.add(box(1.4 - i % 2 * .35, .15, .07, .03), '#a9b6dc', [-i % 2 * .17, .95 - i * .3, .14]); });
    glyph(k, 'A', '#f0464b', -1.12, 3, .42, 1.25, .16); k.at(1.14, 3.65, .3, -.32, 1, () => k.add(starGeo(.55, .1), GOLD, [0, 0, 0], [0, 0, 0], 1, 'gold', .9));
  },
  animals(k) { k.at(-1.1, .1, -.5, .25, 1.12, () => bear(k)); k.add(cyl(1.55, 1.65, .16), '#e9d3a2', [1.75, .12, .9]).add(cyl(1.32, 1.32, .1), '#54c6f2', [1.75, .19, .9], [0, 0, 0], 1, 'toy', 1); k.at(1.75, .1, .9, -.6, .85, () => duck(k)); },
  food(k) {
    k.add(cyl(2.75, 2.9, .22, 40), '#fff', [0, .2, 0]).add(cyl(2.3, 2.3, .85, 40), '#f7c983', [0, .72, 0]).add(cyl(2.36, 2.36, .3, 40), '#fff6f2', [0, 1.25, 0]).add(cyl(2.3, 2.3, .85, 40), '#f7c983', [0, 1.8, 0]).add(cyl(2.42, 2.36, .55, 40), '#ffb3cb', [0, 2.4, 0]);
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18; k.add(cap(.19, .25 + (i * 7 % 5) * .09), '#ffb3cb', [sin(a) * 2.3, 2.02 - (i * 7 % 5) * .04, cos(a) * 2.3], [0, 0, 0], 1, 'toy', .95); }
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9; k.add(SPH, '#fff', [sin(a) * 1.85, 2.74, cos(a) * 1.85], [0, 0, 0], [.42, .26, .42]); strawberry(k, sin(a) * 1.85, 2.8, cos(a) * 1.85, .68); }
    k.add(SPH, '#fff', [0, 2.75, 0], [0, 0, 0], [.95, .35, .95]); strawberry(k, 0, 2.9, 0, 1.75);
  },
  colors(k) { ['#ee4444', '#ff9330', '#ffd23f', '#46bd62', '#3b8df0', '#9a62e8', '#ff79b4'].forEach((c, i) => { const x = (i - 3) * .92, h = 2.1 + sin(i * 1.9) * .6 + (3 - abs(i - 3)) * .45, z = -abs(i - 3) * -.22; k.add(cyl(.41, .41, h), c, [x, h / 2 + .1, z]).add(cyl(.42, .42, .2), '#fff', [x, h * .28, z]).add(cyl(.42, .42, .2), '#fff', [x, h * .84, z]).add(cyl(.13, .36, .72), c, [x, h + .44, z]).add(BALL, c, [x, h + .8, z], [0, 0, 0], .13); }); for (const [x, c] of [[-1.5, '#3b8df0'], [0, '#ffd23f'], [1.5, '#ee4444']]) k.add(cyl(.42, .36, .7), '#e8ecf6', [x, .45, 1.75]).add(cyl(.39, .39, .08), c, [x, .8, 1.75]).add(SPH, c, [x + .3, .6, 2.02], [0, 0, 0], [.14, .3, .14]); },
  numbers(k) { [['1', '#ff7a4d', -1.95, 2.7, 0], ['2', '#35bd8f', .05, 3.3, -.3], ['3', '#8b6bf0', 2.1, 2.7, 0]].forEach(([c, q, x, h, z]) => { k.add(box(1.75, .6, 1.5, .18), CREAM, [x, .4, z]); glyph(k, c, q, x, 1.05, z, h - .5); }); },
  family(k) { house(k, 3.9, 2.4, '#fff1d8', '#f2665e'); k.add(heartGeo(), '#ff5b83', [0, 5.35, .4], [0, 0, 0], .85); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(box(.16, .8, .14, .06), '#fff', [s * (1.1 + i * .48), .45, 2.75]).add(box(.5, .12, .08, .03), '#fff', [s * (1.1 + i * .48), .5, 2.72]); },
  body(k) { k.at(0, .1, 0, 0, 1.12, () => kid(k)); },
  school(k) { k.add(box(5.6, 2.2, 2.6, .16), '#ffe2ad', [0, 1.2, 0], [0, 0, 0], 1, 'matte', .85).add(box(5.95, .36, 2.95, .14), '#4b7fd6', [0, 2.42, 0]).add(box(1.8, 3.7, 2.8, .16), '#fff0d0', [0, 1.9, .15], [0, 0, 0], 1, 'matte', .85).add(prism(2.3, 1.1, 3.1), '#4b7fd6', [0, 3.75, .15]).add(cyl(.58, .58, .14), '#fff', [0, 2.95, 1.57], [PI / 2, 0, 0]).add(ring(.58, .08), GOLD, [0, 2.95, 1.62]).add(box(.07, .4, .06, .02), NAVY, [0, 3.08, 1.68]).add(box(.3, .07, .06, .02), NAVY, [.12, 2.93, 1.68]).add(box(.8, 1.25, .14, .06), WOOD, [0, .75, 1.56]).add(cyl(.05, .05, 1.8, 8), '#e9edf7', [0, 5.5, .15]).add(box(1, .58, .07, .03), RED, [.52, 6.05, .15]); for (const x of [-2.15, -1.3, 1.3, 2.15]) k.add(box(.62, .85, .1, .05), '#fff', [x, 1.35, 1.29]).add(box(.48, .7, .1, .04), '#8fdcff', [x, 1.35, 1.32], [0, 0, 0], 1, 'glow'); },
  go(k) {
    k.add(cyl(1.7, 1.95, .5), '#aab4cf', [-.3, .3, 0]).add(ring(1.5, .09), GOLD, [-.3, .58, 0], [PI / 2, 0, 0]);
    k.add(lathe([[0, 0], [.55, 0], [.82, .5], [.98, 1.4], [.94, 2.3], [.68, 3.1]]), '#f7f9ff', [-.3, 1, 0], [0, 0, 0], 1, 'toy', .84).add(lathe([[.7, 0], [.46, .55], [.16, 1.05], [0, 1.15]]), RED, [-.3, 4.06, 0]).add(cyl(1.0, .98, .24), '#3b8df0', [-.3, 1.95, 0]).add(ring(.38, .1), GOLD, [-.3, 3.05, .84], [-.1, 0, 0]).add(SPH, '#8fdcff', [-.3, 3.05, .8], [0, 0, 0], [.36, .36, .14], 'glow').add(cyl(.42, .6, .4), NAVY, [-.3, .85, 0]);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 3; k.add(box(.2, 1.35, .95, .09), RED, [-.3 + sin(a) * 1.05, 1.15, cos(a) * 1.05], [0, a, 0]); }
    k.at(2.15, .15, 1.2, -.35, 1, () => { k.add(box(1.9, .55, 1.0, .22), '#ffcf3b', [0, .55, 0]).add(box(1.05, .55, .88, .22), '#ffcf3b', [-.05, 1, 0]).add(box(.8, .34, .92, .1), '#8fdcff', [-.05, 1.02, 0], [0, 0, 0], 1, 'glow'); for (const x of [-.58, .58]) for (const z of [-.48, .48]) k.add(cyl(.28, .28, .2, 18), NAVY, [x, .3, z], [PI / 2, 0, 0]).add(cyl(.13, .13, .24, 12), '#fff', [x, .3, z], [PI / 2, 0, 0]); });
  },
  sky(k) { ['#f24b4b', '#ff9a3d', '#ffd940', '#4fc66a', '#3f9bf2', '#9468ea'].forEach((c, i) => k.add(ring(3.05 - i * .31, .17, PI, 40), c, [0, .5, 0], [0, 0, 0], 1, 'toy', .95)); cloudPuff(k, -2.3, .75, .15, .85); cloudPuff(k, 2.3, .75, .15, .85); k.add(starGeo(.6, .2), GOLD, [0, 4.4, 0], [0, 0, 0], 1, 'gold', .9); }
};
const STOPS = ['album', 'abc', 'book', ...THEMES.map(t => t.id)], COLOR = { album: '#ff9ecb', abc: '#ffe36b', book: UNITS[0].color, ...Object.fromEntries(THEMES.map(t => [t.id, t.color])) };
const angle = id => STOPS.indexOf(id) * TAU / STOPS.length;

/* ---------- 島 ---------- */
const noise = (a, r) => sin(a * 3 + r * .7) * .5 + sin(a * 7 - r * 1.3) * .3 + sin(a * 13 + r * 2.1) * .2;
function terrain(profile, n, paint, bump) {
  const g = lathe(profile, n), p = g.attributes.position, C = new Float32Array(p.count * 3), c = new T.Color();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const r = Math.hypot(x, z), a = Math.atan2(x, z); if (bump) { const f = 1 + bump(a, r, y); x *= f; z *= f; p.setXYZ(i, x, y, z); } paint(c, a, r, y); c.toArray(C, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals();
  const nn = g.attributes.normal, rows = profile.length; for (let j = 0; j < rows; j++) { const e = n * rows + j, v = new T.Vector3().fromBufferAttribute(nn, j).add(new T.Vector3().fromBufferAttribute(nn, e)).normalize(); nn.setXYZ(j, v.x, v.y, v.z); nn.setXYZ(e, v.x, v.y, v.z); } // 接縫
  return g;
}
function buildIsland(scene) {
  const k = new Kit(), A = new T.Color('#93d56b'), B = new T.Color('#62b95a'), SAND = new T.Color('#ffe6ae'), WET = new T.Color('#e2c083'), SNOW = new T.Color('#ffffff'), ROCK1 = new T.Color('#7f93dc'), ROCK2 = new T.Color('#a9c6ee');
  const prof = []; for (let r = 28; r >= 0; r -= .5) prof.unshift([r || .001, r < 26 ? 0 : -((r - 26) ** 2) * .09]); prof.push([29.2, -.75], [30.6, -1.15], [32, -1.9], [33, -3]); prof.reverse();
  k.add(terrain(prof, 120, (c, a, r) => { if (r < 26.8 + noise(a, 0) * .5) c.lerpColors(B, A, .5 + noise(a, r) * .5); else c.lerpColors(SAND, WET, min(1, max(0, (r - 29) / 2.5))); }), null, [0, 0, 0], [0, 0, 0], 1, 'matte');
  const m = []; for (let i = 0; i <= 52; i++) { const t = i / 52; m.push([mix(10.6, 2.0, t ** .62), t * t * .3 * 12.5 + t * .7 * 12.5 - .1]); } m.push([1.6, 12.55], [.9, 12.2], [.001, 12.1]);
  k.add(terrain(m, 144, (c, a, r, y) => { const s = 7.6 + noise(a * 1, 3) * 1.5 + sin(a * 9) * .45; if (y > s) c.copy(SNOW); else if (y < 1.2 + noise(a, 1) * .5) c.lerpColors(B, A, .35); else c.lerpColors(ROCK2, ROCK1, min(1, y / 8)); }, (a, r, y) => y > .2 && y < 12 ? noise(a, y * .25) * .035 : 0), null, [0, 0, 0], [0, 0, 0], 1, 'matte');
  // 軌道
  k.add(lathe([[R - 1.25, 0], [R - 1, .2], [R + 1, .2], [R + 1.25, 0]].reverse(), 140), '#dcc7a0', [0, 0, 0], [0, 0, 0], 1, 'matte', .9);
  for (const s of [-.55, .55]) k.add(new T.TorusGeometry(R + s, .085, 8, 180), '#c9d2ea', [0, .43, 0], [PI / 2, 0, 0], 1, 'gold', 1);
  // 車站
  for (const id of STOPS) k.at(sin(angle(id)) * SITE, 0, cos(angle(id)) * SITE, angle(id), 1, () => {
    const c = new T.Color(COLOR[id]); k.add(cyl(3.45, 3.6, .2, 44), '#fff', [0, .06, 0], [0, 0, 0], 1, 'matte', .95).add(cyl(3.2, 3.2, .1, 44), c.clone().lerp(new T.Color('#fff'), .25), [0, .16, 0], [0, 0, 0], 1, 'matte', 1);
    k.at(0, .16, 0, 0, .98, () => LANDMARK[id](k));
    k.add(box(4.6, .46, .85, .14), '#fff', [0, .2, 4], [0, 0, 0], 1, 'toy', .85).add(box(4.6, .1, .9, .04), c, [0, .44, 4]);
    for (const s of [-1, 1]) k.add(cyl(.06, .09, 2, 10), NAVY, [s * 3.55, 1, 3.1]).add(SPH, '#fff3c4', [s * 3.55, 2.15, 3.1], [0, 0, 0], .27, 'glow').add(cyl(.02, .3, .18, 14), NAVY, [s * 3.55, 2.42, 3.1]);
  });
  // 山腳小村
  for (let i = 0; i < STOPS.length; i++) { const a = (i + .5) * TAU / STOPS.length, r = 12.6 + (i % 3) * .5; if (i % 2) k.at(sin(a) * r, 0, cos(a) * r, a, .62 + i % 3 * .08, () => house(k, 2.4, 1.7, ['#fff7ea', '#ffe9d6', '#eaf4ff'][i % 3], ['#ff7461', '#4f9fe8', '#ffb43d'][i % 3])); }
  const g = k.group(); scene.add(g);
  // 樹：同一個模型重複擺放
  const tree = (leaf, twist) => { const t = new Kit(); t.add(cyl(.13, .22, 1.5, 10), twist ? '#7d4d46' : '#93603c', [0, .75, 0], [0, 0, 0], 1, 'matte'); (twist ? [[0, 2.3, 0, .82], [-.72, 1.95, .1, .6], [.72, 2, -.1, .62], [.1, 1.95, .62, .58], [-.1, 2.05, -.6, .58]] : [[0, 1.9, 0, .85], [.1, 2.65, 0, .64], [-.38, 1.65, .3, .55], [.42, 1.7, .22, .52]]).forEach(([x, y, z, r], i) => t.add(BALL, leaf[i % leaf.length], [x, y, z], [0, 0, 0], r, 'matte', .72)); return t.build('matte'); };
  const place = (geo, spots, cast = true) => { const m = new T.InstancedMesh(geo, MAT.matte, spots.length), o = new T.Object3D(); spots.forEach(([a, r, s, y = 0], i) => { o.position.set(sin(a) * r, y, cos(a) * r); o.rotation.y = a * 5; o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const gap = i => (i + .5) * TAU / STOPS.length, sak = [], grn = [], fl = [], bush = [];
  for (let i = 0; i < STOPS.length; i++) { sak.push([gap(i) - .06, 17.6, rand(1.05, 1.3)], [gap(i) + .07, 15, rand(.85, 1.1)]); grn.push([gap(i) + .1, 18.6, rand(.6, .78)], [gap(i) - .13, 13.9, rand(.9, 1.15)], [gap(i) + .24, 12.1, rand(.7, .95)], [gap(i) - .28, 11.6, rand(.7, .9)]); if (i % 2 === 0) sak.push([gap(i), 12.4, 1.15]); }
  for (let i = 0; i < 170; i++) { const a = rand(0, TAU), out = i % 3; fl.push([a, out ? rand(23.8, 26.4) : rand(19.6, 20.4), rand(.75, 1.2)]); }
  for (let i = 0; i < 26; i++) bush.push([i * TAU / 26 + rand(-.05, .05), rand(25.2, 26.3), rand(.4, .7)]);
  place(tree(['#ffb7d2', '#ffa3c6', '#ffc9de'], 1), sak); place(tree(['#5cc653', '#79d65c', '#4db54f']), grn);
  const b = new Kit(); b.add(BALL, '#58c452', [0, .3, 0], [0, 0, 0], [1, .8, .9], 'matte').add(BALL, '#6fd158', [.7, .15, .2], [0, 0, 0], .62, 'matte').add(BALL, '#4fb84d', [-.7, .12, .1], [0, 0, 0], .58, 'matte'); place(b.build('matte'), bush);
  const f = [new Kit(), new Kit(), new Kit()]; ['#ff5f92', '#ffd23f', '#ffffff'].forEach((c, i) => { f[i].add(cyl(.03, .03, .42, 6), '#3d9c46', [0, .21, 0], [0, 0, 0], 1, 'matte'); if (i === 0) f[i].add(BALL, c, [0, .5, 0], [0, 0, 0], [.13, .17, .13], 'matte'); else { for (let p = 0; p < 5; p++) f[i].add(BALL, c, [sin(p * TAU / 5) * .12, .45, cos(p * TAU / 5) * .12], [0, 0, 0], [.09, .05, .09], 'matte'); f[i].add(BALL, '#ff9a2e', [0, .48, 0], [0, 0, 0], .07, 'matte'); } place(f[i].build('matte'), fl.filter((_, j) => j % 3 === i), false); });
  const tie = new Kit(); tie.add(box(.42, .16, 1.75, .06), '#9b6844', [0, .27, 0], [0, 0, 0], 1, 'matte'); const ties = [], N = 116, m2 = new T.InstancedMesh(tie.build('matte'), MAT.matte, N), o = new T.Object3D(); for (let i = 0; i < N; i++) { const a = i * TAU / N; o.position.set(sin(a) * R, 0, cos(a) * R); o.rotation.y = a; o.updateMatrix(); m2.setMatrixAt(i, o.matrix); } m2.receiveShadow = true; m2.frustumCulled = false; scene.add(m2);
}

/* ---------- 火車：車頭朝 +x ---------- */
function axle(r) { const k = new Kit(); for (const z of [-.62, .62]) { k.add(new T.TorusGeometry(r * .88, r * .13, 10, 28), NAVY, [0, 0, z], [0, 0, 0], 1, 'toy', 1).add(cyl(r * .22, r * .22, .2, 14), GOLD, [0, 0, z], [PI / 2, 0, 0], 1, 'gold', 1).add(new T.TorusGeometry(r * .72, r * .06, 8, 24), GOLD, [0, 0, z], [0, 0, 0], 1, 'gold', 1); for (let i = 0; i < 4; i++) k.add(cyl(r * .06, r * .06, r * 1.5, 8), GOLD, [0, 0, z], [0, 0, i * PI / 4], 1, 'gold', 1); } k.add(cyl(.07, .07, 1.3, 8), NAVY, [0, 0, 0], [PI / 2, 0, 0]); const g = k.group(); g.userData.r = r; return g; }
function buildTrain(scene) {
  const loco = new T.Group(), k = new Kit(), wheels = [], X = [0, 0, PI / 2];
  k.add(box(4.5, .26, 1.25, .1), NAVY, [.1, .98, 0]);
  k.add(cyl(.8, .8, 2.3, 36), RED, [.75, 1.82, 0], X, 1, 'toy', 1).add(cyl(.86, .86, .5, 36), NAVY, [2.05, 1.82, 0], X, 1, 'toy', 1).add(SPH, '#465090', [2.28, 1.82, 0], [0, 0, 0], [.2, .74, .74]).add(new T.TorusGeometry(.8, .08, 10, 36), GOLD, [2.3, 1.82, 0], [0, PI / 2, 0], 1, 'gold', 1);
  for (const x of [-.3, .75, 1.74]) k.add(cyl(.84, .84, .13, 36), GOLD, [x, 1.82, 0], X, 1, 'gold', 1);
  k.add(cyl(.26, .3, .8), NAVY, [1.9, 2.8, 0]).add(cyl(.52, .28, .5), NAVY, [1.9, 3.35, 0]).add(cyl(.55, .55, .14), GOLD, [1.9, 3.6, 0], [0, 0, 0], 1, 'gold').add(lathe([[.42, 0], [.42, .25], [.3, .5], [0, .6]]), GOLD, [.55, 2.55, 0], [0, 0, 0], 1, 'gold').add(BALL, GOLD, [.55, 3.2, 0], [0, 0, 0], .11, 'gold');
  k.add(cyl(.27, .27, .3), GOLD, [2.5, 2.35, 0], X, 1, 'gold', 1).add(SPH, '#fff6cf', [2.66, 2.35, 0], [0, 0, 0], [.1, .22, .22], 'glow');
  // 駕駛室：矮牆、四根柱子、圓屋頂，看得到裡面的兔子
  k.add(box(1.75, 1.15, 1.75, .16), RED, [-1.3, 1.65, 0]).add(box(1.85, .14, 1.85, .06), GOLD, [-1.3, 2.25, 0], [0, 0, 0], 1, 'gold');
  for (const x of [-2.05, -.55]) for (const z of [-.76, .76]) k.add(cyl(.075, .075, 1.75, 12), GOLD, [x, 3.1, z], [0, 0, 0], 1, 'gold');
  k.add(box(2.25, .26, 2.2, .12), NAVY, [-1.3, 4.02, 0]).add(SPH, NAVY, [-1.3, 4.05, 0], [0, 0, 0], [1.05, .42, 1.02]).add(box(2.3, .1, 2.26, .04), GOLD, [-1.3, 3.88, 0], [0, 0, 0], 1, 'gold');
  for (let i = -3; i <= 3; i++) k.add(cyl(.055, .055, 1.05, 8), GOLD, [2.62 + (.32 - abs(i) * .05), .68, i * .17], [0, 0, .75], 1, 'gold'); k.add(box(.2, .22, 1.3, .06), RED, [2.32, 1, 0]);
  const body = k.group(); loco.add(body);
  const w = (p, x, r) => { const a = axle(r); a.position.set(x, .5 + r, 0); p.add(a); wheels.push(a); }; w(loco, 1.75, .4); w(loco, .75, .4); w(loco, -1.2, .62);
  // 兔子司機
  const bun = new Kit(); bun.add(SPH, '#fff', [0, 1.95, 0], [0, 0, 0], [.5, .55, .5]).add(box(.78, .6, .8, .25), '#3b8df0', [0, 1.8, 0]).add(SPH, '#fff', [0, 2.82, 0], [0, 0, 0], [.6, .54, .58]).add(ring(.36, .11, TAU, 24), '#ffcf3b', [0, 2.36, 0], [PI / 2, 0, 0]);
  for (const s of [-1, 1]) bun.add(BALL, '#1e2036', [s * .22, 2.9, .53], [0, 0, 0], [.075, .11, .05]).add(BALL, '#fff', [s * .22 + .03, 2.95, .575], [0, 0, 0], .028).add(BALL, '#ffb3c6', [s * .38, 2.72, .45], [0, 0, 0], [.11, .07, .06]).add(SPH, '#fff', [s * .1, 2.68, .5], [0, 0, 0], [.14, .11, .12]).add(cap(.12, .35), '#fff', [s * .55, 2.15, .3], [1, 0, s * .4]); bun.add(BALL, '#ff7d9d', [0, 2.77, .61], [0, 0, 0], [.075, .055, .05]);
  const bunny = bun.group(), ears = []; for (const s of [-1, 1]) { const e = new Kit(); e.add(cap(.14, .5), '#fff', [0, .34, 0], [0, 0, 0], [1, 1, .7]).add(cap(.075, .4), '#ffb3c6', [0, .34, .07], [0, 0, 0], [1, 1, .6]); const g = e.group(); g.position.set(s * .23, 3.2, 0); g.rotation.z = -s * .22; g.scale.setScalar(.72); bunny.add(g); ears.push(g); }
  bunny.position.set(-1.25, .12, .12); bunny.rotation.y = .3; bunny.scale.setScalar(.98); loco.add(bunny); // 面向外側，讓孩子看得到臉
  const cars = [['#ff9ecb', c => { glyph(c, 'A', '#f0464b', -.85, 1.95, .1, 1.05, .14); glyph(c, 'B', '#ffc02e', 0, 2.05, -.05, 1.2, .14); glyph(c, 'C', '#3a97ee', .85, 1.95, .1, 1.05, .14); }], ['#5fc9a0', c => { for (const [x, z, y] of [[-.8, .3, 1.7], [0, .35, 1.75], [.8, .3, 1.7], [-.45, -.3, 1.95], [.45, -.3, 1.95], [0, 0, 2.3]]) strawberry(c, x, y, z, .85); }], ['#7fb6ff', c => { c.add(starGeo(.62, .2), GOLD, [-.55, 2.35, 0], [0, .2, .15], 1, 'gold', .9).add(box(.85, .85, .85, .08), '#ff6f8f', [.6, 2.05, 0]).add(box(.18, .88, .88, .03), '#fff', [.6, 2.05, 0]).add(ring(.17, .06), '#fff', [.45, 2.6, 0], [0, .4, .5]).add(ring(.17, .06), '#fff', [.75, 2.6, 0], [0, -.4, -.5]); [['#ff5b5b', -1.1, 4.4], ['#ffd23f', -.6, 4.95], ['#6fd08c', -.1, 4.45]].forEach(([q, x, y]) => c.add(SPH, q, [x, y, -.35], [0, 0, 0], [.42, .5, .42]).add(cyl(.012, .012, y - 2, 5), '#fff', [mix(x, -.6, .5), mix(y, 1.7, .52), -.35], [0, 0, (-.6 - x) / (y - 1.8)])); }]].map(([color, load]) => {
    const g = new T.Group(), c = new Kit(); c.add(box(3.1, .24, 1.2, .1), NAVY, [0, .95, 0]).add(box(3, 1.0, 1.75, .2), color, [0, 1.5, 0]).add(box(3.12, .16, 1.87, .07), GOLD, [0, 2, 0], [0, 0, 0], 1, 'gold').add(cyl(.09, .09, 1, 10), NAVY, [1.85, .95, 0], X);
    for (const x of [-1, 0, 1]) c.add(box(.8, .56, .08, .04), '#fff', [x, 1.48, .88]).add(box(.8, .56, .08, .04), '#fff', [x, 1.48, -.88]);
    load(c); g.add(c.group()); w(g, -.9, .42); w(g, .9, .42); scene.add(g); return g;
  });
  scene.add(loco); const smoke = new T.InstancedMesh(BALL, new T.MeshStandardMaterial({ color: '#fff', roughness: 1, emissive: '#fff', emissiveIntensity: .25 }), 12); smoke.frustumCulled = false; scene.add(smoke);
  const lamp = new T.PointLight('#ffdf9a', 0, 16, 1.6); lamp.position.set(3.4, 2.4, 0); loco.add(lamp);
  return { loco, cars, wheels, ears, bunny, smoke, lamp };
}

/* ---------- 啟動 ---------- */
const host = document.getElementById('world'), signs = document.getElementById('signs');
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); // 不支援時會丟出錯誤，由 app.js 接住
renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.02; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
host.append(renderer.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .5, 400);
const hemi = new T.HemisphereLight('#dff3ff', '#8fce7a', 1.05), sun = new T.DirectionalLight('#fff2d2', 2.7); sun.position.set(26, 44, 30); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -31, right: 31, top: 31, bottom: -31, near: 10, far: 110 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 5; scene.add(hemi, sun);
{ // 柔和的攝影棚反光，讓玩具表面有光澤
  const s = new T.Scene(); s.background = new T.Color('#b9d8ea'); const p = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; p('#fff', 5, 0, 9, 3, 10, 6); p('#fff3d8', 3, 9, 4, 2, 5, 7); p('#e4f1ff', 2, -9, 3, -2, 5, 7); p('#7fbf74', 1, 0, -9, 0, 18, 18);
  const g = new T.PMREMGenerator(renderer); scene.environment = g.fromScene(s, .04).texture; g.dispose();
}
buildIsland(scene); const train = buildTrain(scene);
const sky = new T.Mesh(new T.SphereGeometry(190, 24, 32), new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false })); sky.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(sky.geometry.attributes.position.count * 3), 3)); scene.add(sky);
const sea = new T.Mesh(new T.CircleGeometry(185, 72), new T.MeshStandardMaterial({ roughness: .32, envMapIntensity: .5 })); sea.rotation.x = -PI / 2; sea.position.y = -1.25; sea.receiveShadow = true; scene.add(sea);
const foam = [0, 1].map(i => { const m = new T.Mesh(new T.RingGeometry(30.7, 31.5, 120), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = -1.2 + i * .01; scene.add(m); return m; });
const clouds = new T.Group(); { const k = new Kit(); for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = PI + (i - 4) * .3, r = i % 2 ? 52 : 40; k.at(sin(a) * r, i % 2 ? rand(12, 17) : rand(5, 9), cos(a) * r, a + PI, 1, () => cloudPuff(k, 0, 0, 0, rand(1.9, 3))); } clouds.add(...k.group(false).children); clouds.children.forEach(m => { m.receiveShadow = false; m.material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#fff', emissiveIntensity: .22 }); }); scene.add(clouds); }
const plane = (() => { const k = new Kit(), X = [0, 0, PI / 2]; k.add(cap(.5, 2), '#fff', [0, 0, 0], X, 1, 'toy', .95).add(box(.9, .14, 4.6, .07), '#ff6f61', [.2, .05, 0]).add(box(.55, .12, 1.7, .06), '#ff6f61', [-1.35, .2, 0]).add(box(.6, .85, .13, .06), '#ff6f61', [-1.4, .6, 0], [0, 0, .25]).add(SPH, '#8fdcff', [.85, .3, 0], [0, 0, 0], [.42, .3, .34], 'glow').add(SPH, GOLD, [1.55, 0, 0], [0, 0, 0], .2, 'gold'); const g = k.group(false); scene.add(g); return g; })();
const starPts = (() => { const p = []; for (let i = 0; i < 320; i++) { const a = rand(0, TAU), h = rand(.05, 1); p.push(sin(a) * cos(h) * 170, sin(h) * 170, cos(a) * cos(h) * 170); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: '#fff', size: 2.6, sizeAttenuation: false, fog: false })); scene.add(m); return m; })();
const loader = new T.TextureLoader(), face = ['sun', 'moon'].map(n => { const t = loader.load(`img/${n}.webp`); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, fog: false, toneMapped: false, depthWrite: false, depthTest: false })); s.renderOrder = 5; s.scale.setScalar(17); scene.add(s); return s; });

const dark = matchMedia('(prefers-color-scheme:dark)');
function paintTime() {
  const t = document.documentElement.dataset.theme, n = t ? t === 'dark' : dark.matches, stops = (n ? ['#f0a0ac', '#8a62ae', '#39348a', '#15184a'] : ['#f2fbff', '#b5e8ff', '#5cc1f7', '#2b9bea']).map(c => new T.Color(c)), c = new T.Color(), p = sky.geometry.attributes.position, q = sky.geometry.attributes.color;
  for (let i = 0; i < p.count; i++) { const h = max(0, p.getY(i) / 190), s = [0, .1, .32, .8]; let j = 0; while (j < 2 && h > s[j + 1]) j++; c.lerpColors(stops[j], stops[j + 1], min(1, (h - s[j]) / (s[j + 1] - s[j]))); q.setXYZ(i, c.r, c.g, c.b); } q.needsUpdate = true;
  scene.fog = new T.Fog(n ? '#a873a8' : '#d3f0fb', 75, 185); sea.material.color.set(n ? '#3b4aa6' : '#3cb9ef');
  hemi.color.set(n ? '#8f93ea' : '#dff3ff'); hemi.groundColor.set(n ? '#40508c' : '#8fce7a'); hemi.intensity = n ? 1 : 1.05; sun.color.set(n ? '#b9c2ff' : '#fff2d2'); sun.intensity = n ? 1.25 : 2.45; scene.environmentIntensity = n ? .45 : 1;
  MAT.glow.emissiveIntensity = n ? 1.5 : 0; train.lamp.intensity = n ? 45 : 0; starPts.visible = n; face[0].visible = !n; face[1].visible = n; foam.forEach(f => f.material.color.set(n ? '#a9b4ff' : '#fff')); renderer.shadowMap.needsUpdate = true; wake();
}
dark.addEventListener('change', paintTime);

/* ---------- 火車移動、鏡頭 ---------- */
let mode = 'off', theta = angle('album') + .1, yaw = theta + .12, yawTo = yaw, pitch = .27, anim = null, base = 0, goal = null, speed = 0, close = 0, closeTo = 0, last = 0, raf = 0, time = 0, touched = false, frames = 0;
const pos = new T.Vector3(), look = new T.Vector3(), v = new T.Vector3(), dir = new T.Vector3();
function setTrain() {
  const put = (g, a) => { g.position.set(sin(a) * R, 0, cos(a) * R); g.rotation.y = a; };
  put(train.loco, theta); train.cars.forEach((c, i) => put(c, theta - (4.45 + i * 3.75) / R));
}
function near(a, b) { return b + Math.round((a - b) / TAU) * TAU; } // 把角度 b 換成最靠近 a 的那一圈
function drawSigns() {
  const w = host.clientWidth, h = host.clientHeight;
  for (const el of signs.children) {
    const a = angle(el.dataset.t); v.set(sin(a) * SITE, 7.1, cos(a) * SITE); dir.copy(cam.position).setY(0).normalize(); const f = sin(a) * dir.x + cos(a) * dir.z; v.project(cam);
    const show = mode === 'home' && f > .3 && abs(v.x) < 1.02; el.style.visibility = show ? 'visible' : 'hidden'; if (!show) continue;
    const s = mix(.72, 1, (f - .3) / .7) * (w < 600 ? .66 : 1); el.style.transform = `translate(-50%,-50%) translate(${(v.x + 1) * w / 2}px,${max(96, (1 - v.y) * h / 2)}px) scale(${s})`; el.style.zIndex = Math.round(f * 100);
  }
}
function step(now) {
  raf = 0; if (mode === 'off' || document.hidden) return; raf = requestAnimationFrame(step);
  const ms = now - last; if (mode === 'ride' && !anim && ms < 30) return; last = now; const dt = min(HQ ? .4 : .05, ms / 1000); time += dt; // 答題時 30 fps 就夠
  const before = theta;
  if (anim) { anim.t += dt / anim.sec; const t = min(1, anim.t); theta = mix(anim.from, anim.to, ease(t)); if (t >= 1) { const d = anim.done; anim = null; d?.(); } }
  speed = (theta - before) * R; for (const w of train.wheels) w.rotation.z -= speed / w.userData.r; setTrain();
  const moving = abs(speed) > 1e-4; if (moving && ++frames % 2) renderer.shadowMap.needsUpdate = true;
  if (!calm) {
    train.ears.forEach((e, i) => { e.rotation.x = sin(time * 5 + i) * .07 - min(.5, abs(speed) * 1.2); }); train.bunny.position.y = .12 + abs(sin(time * (moving ? 9 : 2.4))) * .05; train.loco.position.y = moving ? abs(sin(time * 16)) * .03 : 0;
    clouds.rotation.y = yaw * .999 + sin(time * .05) * .12; const a = time * .13; plane.position.set(sin(a) * 15, 16.5 + sin(time) * .4, cos(a) * 15); plane.rotation.set(-.22, a, 0, 'YXZ'); foam.forEach((f, i) => { const t = (time * .16 + i * .5) % 1; f.scale.setScalar(1.05 - t * .05); f.material.opacity = sin(t * PI) * .55; });
    const o = new T.Object3D(); for (let i = 0; i < 12; i++) { const t = (time * (moving ? .75 : .38) + i / 12) % 1, a = theta + (1.9 - (moving ? t * 3.2 : t * .8)) / R; o.position.set(sin(a) * R, 3.8 + t * 4.6, cos(a) * R); o.scale.setScalar(sin(min(1, t * 1.15) * PI) * (.2 + t * .44)); o.updateMatrix(); train.smoke.setMatrixAt(i, o.matrix); } train.smoke.instanceMatrix.needsUpdate = true;
  }
  // 鏡頭：close 0 = 看整座島，1 = 跟在火車旁邊
  const k = 1 - Math.exp(-dt * (anim ? 5 : 4)); close += (closeTo - close) * (calm ? 1 : k);
  if (mode !== 'home') yawTo = near(yaw, theta - .2); yaw += (yawTo - yaw) * (calm ? 1 : k);
  const asp = cam.aspect, far = mix(asp < 1 ? 64 : 57, asp < 1 ? 50 : 41, close) + (asp < .6 ? 13 * (1 - close) : 0), el = mix(pitch, .2, close), cx = sin(yaw), cz = cos(yaw);
  look.set(cx * mix(5, 19, close), mix(asp < 1 ? 5.4 : 2.6, asp < 1 ? 12.6 : 8.3, close), cz * mix(5, 19, close)); const reach = far - mix(5, 19, close) * 0; pos.set(cx * reach * cos(el) + cx * mix(0, 8, close), look.y + reach * sin(el), cz * reach * cos(el) + cz * mix(0, 8, close)); cam.position.copy(pos); cam.lookAt(look);
  for (const s of face) { s.material.opacity = 1 - close; s.position.set(asp < 1 ? .45 : .42, asp < 1 ? .66 : .74, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(165).add(cam.position); }
  if (mode === 'home') drawSigns();
  renderer.render(scene, cam); tune(ms);
}
const wake = () => { if (!raf && mode !== 'off') { last = performance.now(); raf = requestAnimationFrame(step); } };
document.addEventListener('visibilitychange', wake);
/* 跟不上時：先降解析度，再關陰影，最後回 2D */
let level = 0, slow = 0, seen = 0;
function tune(ms) {
  if (HQ || (mode === 'ride' && !anim) || ms > 400) return; seen++; if (seen < 30) return; slow = mix(slow || ms, ms, .04); if (seen < 110) return;
  if (slow > 24 && level < 3) { level++; seen = slow = 0; if (level === 2) { sun.castShadow = false; } resize(); } else if (slow > 60 && level === 3) world.fail();
}
function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setPixelRatio(min(devicePixelRatio, [2, 1.5, 1.25, 1][level])); renderer.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 40 : 34; cam.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(host); resize();
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); world.fail(); });

/* ---------- 手指：拖曳轉島，點車站出發 ---------- */
const hits = STOPS.map(id => { const m = new T.Mesh(new T.SphereGeometry(3.7, 8, 6)); m.position.set(sin(angle(id)) * SITE, 2.4, cos(angle(id)) * SITE); m.userData.id = id; m.updateMatrixWorld(); return m; }), ray = new T.Raycaster();
let down = null;
host.addEventListener('pointerdown', e => { if (anim && mode === 'drive') { anim.t = 1; return; } if (mode !== 'home' || down) return; down = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: yawTo, pitch, far: 0 }; host.setPointerCapture(e.pointerId); });
host.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down.far = max(down.far, Math.hypot(dx, dy)); if (down.far > 8) { yawTo = down.yaw - dx * 3.2 / max(500, host.clientWidth); pitch = min(.62, max(.17, down.pitch + dy * .0016)); touched = true; } });
const up = e => { if (!down || e.pointerId !== down.id) return; const tap = down.far <= 8 && e.type === 'pointerup'; down = null; if (!tap) return; const b = host.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const h = ray.intersectObjects(hits)[0]; if (h) world.onpick?.(h.object.userData.id); };
host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);

function driveTo(to, sec, done) { anim?.done?.(); anim = null; if (calm || to - theta < 1e-3) { theta = to; done?.(); return; } anim = { from: theta, to, t: 0, sec, done }; }
const world = window.world = {
  STOPS, onpick: null, onfail: null, info: renderer.info,
  home() { mode = 'home'; closeTo = 0; if (anim) { const d = anim.done; anim = null; d?.(); } yawTo = near(yaw, yaw); seen = slow = 0; wake(); },
  off() { mode = 'off'; for (const el of signs.children) el.style.visibility = 'hidden'; },
  turn(d) { const i = Math.round(yawTo / (TAU / STOPS.length)) + d; yawTo = i * TAU / STOPS.length; },
  goto(id) { return new Promise(done => { mode = 'drive'; closeTo = 1; drawSigns(); let to = near(theta, angle(id)); if (to < theta - .02) to += TAU; wake(); driveTo(to, min(3, 1.1 + (to - theta) * .55), done); }); },
  ride() { mode = 'ride'; closeTo = 1; base = theta; wake(); },
  drive(p) { if (mode === 'ride') driveTo(max(theta, base + p * TAU), 1.5); }, // 一課繞島一圈，完成時回到車站
  fail() { mode = 'off'; world.onfail?.(); },
  shot(m, a, c) { yaw = yawTo = a; close = closeTo = c; } // 測試用
};
setTrain(); paintTime(); renderer.shadowMap.needsUpdate = true;
