/* 3D: dollhouse, walkthrough, measuring and picking. Everything is rebuilt from the model M that build() returns.
   Plan inches (x right, y down, z up) become three.js feet (X = x, Y = z, Z = y). */
(function (root) {
'use strict';
const T = root.THREE, H = root.HOUSE, F = 1 / 12;
const C = {}; const col = h => C[h] || (C[h] = (c => [c.r, c.g, c.b])(new T.Color(h)));

/* Collects quads into one vertex-coloured mesh */
class B {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.at(0, 0, 0); }
  at(x, y, r) { this.x = x; this.y = y; this.co = [1, 0, -1, 0][r & 3]; this.si = [0, 1, 0, -1][r & 3]; return this; }
  tr(x, y) { return [this.x + x * this.co - y * this.si, this.y + x * this.si + y * this.co]; }
  quad(a, b, c, d, n, k, uv) {
    const q = [a, b, c, d].map(v => { const t = this.tr(v[0], v[1]); return [t[0] * F, v[2] * F, t[1] * F]; });
    const N = [n[0] * this.co - n[1] * this.si, n[2], n[0] * this.si + n[1] * this.co];
    const e = [0, 1, 2].map(i => q[1][i] - q[0][i]), f = [0, 1, 2].map(i => q[2][i] - q[0][i]);
    const w = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    const o = w >= 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2], ks = Array.isArray(k[0]) ? k : [k, k, k, k];
    for (const i of o) { this.p.push(...q[i]); this.n.push(...N); this.c.push(...ks[i]); this.u.push(...(uv ? uv[i] : [0, 0])); }
  }
  box(x0, y0, z0, x1, y1, z1, h, bev) {
    const k = typeof h === 'string' ? col(h) : h, b = bev || 0, t = z1 - b;
    this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, t], [x0, y0, t], [0, -1, 0], k); this.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, t], [x0, y1, t], [0, 1, 0], k);
    this.quad([x0, y0, z0], [x0, y1, z0], [x0, y1, t], [x0, y0, t], [-1, 0, 0], k); this.quad([x1, y0, z0], [x1, y1, z0], [x1, y1, t], [x1, y0, t], [1, 0, 0], k);
    if (z0 > .5) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1], k);
    if (b) { const s = Math.SQRT1_2; this.quad([x0, y0, t], [x1, y0, t], [x1 - b, y0 + b, z1], [x0 + b, y0 + b, z1], [0, -s, s], k); this.quad([x0, y1, t], [x1, y1, t], [x1 - b, y1 - b, z1], [x0 + b, y1 - b, z1], [0, s, s], k); this.quad([x0, y0, t], [x0, y1, t], [x0 + b, y1 - b, z1], [x0 + b, y0 + b, z1], [-s, 0, s], k); this.quad([x1, y0, t], [x1, y1, t], [x1 - b, y1 - b, z1], [x1 - b, y0 + b, z1], [s, 0, s], k); }
    this.quad([x0 + b, y0 + b, z1], [x1 - b, y0 + b, z1], [x1 - b, y1 - b, z1], [x0 + b, y1 - b, z1], [0, 0, 1], k); return this;
  }
  /* round: upright by default; ax 'y' lies along local depth */
  cyl(cx, cy, z0, z1, rx, ry, h, tp, ax) {
    const k = col(h), n = 22, m = tp === undefined ? 1 : tp, P = (a, s, e) => { const u = Math.cos(a) * rx * s, v = Math.sin(a) * ry * s; return ax === 'y' ? [cx + u, e ? z1 : z0, cy + v] : [cx + u, cy + v, e ? z1 : z0]; };
    for (let i = 0; i < n; i++) { const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, g = (a + b) / 2, N = ax === 'y' ? [Math.cos(g), 0, Math.sin(g)] : [Math.cos(g), Math.sin(g), 0]; this.quad(P(a, 1, 0), P(b, 1, 0), P(b, m, 1), P(a, m, 1), N, k); const c = ax === 'y' ? [cx, z1, cy] : [cx, cy, z1]; this.quad(P(a, m, 1), P(b, m, 1), c, c, ax === 'y' ? [0, Math.sign(z1 - z0), 0] : [0, 0, 1], k); if (ax === 'y') { const c0 = [cx, z0, cy]; this.quad(P(a, 1, 0), P(b, 1, 0), c0, c0, [0, -Math.sign(z1 - z0), 0], k); } }
    return this;
  }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); return g; }
}

/* ---------- finishes ---------- */
const PAL = { wall: '#f4f1ea', ext: '#cdbd9d', cap: '#1b1b1a', trim: '#fbfaf7', cab: '#e9e5db', cabL: '#b9b3a6', top: '#4a4a47', steel: '#b8bcbd', white: '#fafaf8', dark: '#2a2a29', wood: '#a67c52', woodL: '#c9a57a', stone: '#8b8983', fab: '#a9aca6', fab2: '#ded8cb', brick: '#bba888', rug: '#e8e2d5', linen: '#f3efe6', blue: '#5f7480' };
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function texture(kind) {
  const W = 512, Hh = kind === 'wood' ? 1024 : 512, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), r = rnd(kind.length * 7919 + 13);
  if (kind === 'wood') { const n = 8, w = W / n; for (let i = 0; i < n; i++) { let y = -r() * 500; while (y < Hh) { const L = 420 + r() * 420, t = r(); g.fillStyle = `hsl(${31 + t * 5} ${34 + t * 8}% ${66 + r() * 7}%)`; g.fillRect(i * w, y, w, L); for (let j = 0; j < 16; j++) { g.fillStyle = `rgba(90,58,28,${.03 + r() * .06})`; g.fillRect(i * w + r() * w, y, .6 + r() * 1.6, L); } g.fillStyle = 'rgba(60,40,20,.42)'; g.fillRect(i * w, y, w, 1.6); y += L; } g.fillStyle = 'rgba(60,40,20,.36)'; g.fillRect(i * w, 0, 1.5, Hh); } }
  if (kind === 'tile') { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = 84 + r() * 3; g.fillStyle = `hsl(42 9% ${v}%)`; g.fillRect(i * W / 3, j * W / 3, W / 3, W / 3); } speck(1800, .05); g.strokeStyle = '#b3b0a7'; g.lineWidth = 3; for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(i * W / 3, 0); g.lineTo(i * W / 3, W); g.moveTo(0, i * W / 3); g.lineTo(W, i * W / 3); g.stroke(); } }
  if (kind === 'carpet') { g.fillStyle = '#cbc5b8'; g.fillRect(0, 0, W, W); speck(26000, .13); }
  if (kind === 'conc') { g.fillStyle = '#c3c1bb'; g.fillRect(0, 0, W, W); speck(9000, .07); g.strokeStyle = 'rgba(80,80,76,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, W, W); }
  if (kind === 'roof') { g.fillStyle = '#8b7d6b'; g.fillRect(0, 0, W, W); for (let j = 0; j < 8; j++) { for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * .08})`; g.fillRect((i + (j % 2) / 2) * 32, j * 64, 32, 64); } g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, j * 64, W, 4); } }
  function speck(n, a) { for (let i = 0; i < n; i++) { g.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * a})` : `rgba(40,36,28,${r() * a})`; g.fillRect(r() * W, r() * Hh, 1.5 + r() * 1.5, 1.5 + r() * 1.5); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const REP = { wood: [48, 96], tile: [48, 48], carpet: [40, 40], conc: [120, 120] };

class House3D {
  constructor(el, cb) {
    this.el = el; this.cb = cb || {}; this.mode = 'doll'; this.L = {}; this.tool = 'select'; this.keys = {}; this.ms = []; this.doorState = {}; this.joy = [0, 0];
    const r = this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; el.appendChild(r.domElement); r.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none'; r.domElement.tabIndex = 0;
    this.tags = document.createElement('div'); this.tags.className = 'tags'; el.appendChild(this.tags);
    const s = this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(34, 1, 1, 900); this.wcam = new T.PerspectiveCamera(68, 1, .12, 900);
    this.hemi = new T.HemisphereLight('#ffffff', '#d8cfc0', 1.9); s.add(this.hemi); this.sun = new T.DirectionalLight('#fff4e2', 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.bias = -.0005; this.sun.shadow.normalBias = .05; this.sun.shadow.radius = 2.5; s.add(this.sun, this.sun.target);
    this.fill = new T.DirectionalLight('#e8f0ff', .5); s.add(this.fill, this.fill.target);
    this.tx = {}; for (const k of ['wood', 'tile', 'carpet', 'conc', 'roof']) this.tx[k] = texture(k);
    const vc = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .92 }, o));
    this.mat = { wall: vc(), cap: vc({ roughness: 1 }), trim: vc({ roughness: .6 }), body: vc({ roughness: .75 }), glass: new T.MeshStandardMaterial({ color: '#b9d3da', transparent: true, opacity: .26, roughness: .05, depthWrite: false, side: T.DoubleSide }), ceil: new T.MeshStandardMaterial({ color: '#fbfaf6', side: T.DoubleSide, roughness: 1 }), roof: new T.MeshStandardMaterial({ map: this.tx.roof, roughness: .95, side: T.DoubleSide }), sel: new T.MeshBasicMaterial({ color: '#ffe600', transparent: true, opacity: .55, depthWrite: false }), ao: new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.MultiplyBlending, premultipliedAlpha: false }) };
    for (const k of ['wood', 'tile', 'carpet', 'conc']) this.mat[k] = new T.MeshStandardMaterial({ map: this.tx[k], roughness: k === 'wood' ? .55 : k === 'tile' ? .5 : 1 });
    this.shadowPlane = new T.Mesh(new T.PlaneGeometry(900, 900), new T.ShadowMaterial({ opacity: .2 })); this.ground = new T.Mesh(new T.PlaneGeometry(1600, 1600), new T.MeshStandardMaterial({ color: '#b9bba9', roughness: 1 }));
    for (const g of [this.shadowPlane, this.ground]) { g.rotation.x = -Math.PI / 2; g.position.y = -.5; g.receiveShadow = true; s.add(g); }
    this.mg = new T.Group(); s.add(this.mg);
    this.orb = { th: -.52, ph: .82, r: 120, t: new T.Vector3(36, 0, 32) }; this.goal = { th: -.52, ph: .82, r: 120, t: new T.Vector3(36, 0, 32) };
    this.pos = { x: 546, y: 552, yaw: 0, pitch: -.04 }; this.ray = new T.Raycaster(); this.dirty = 1; this.roofT = 0;
    this.bind(); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el); this.size();
    let last = performance.now(); const tick = t => { if (this.dead) return; this.raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t; this.step(dt); }; this.raf = requestAnimationFrame(tick);
  }
  destroy() { this.dead = 1; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.off.forEach(f => f()); this.clear(); Object.values(this.mat).forEach(m => m.dispose()); Object.values(this.tx).forEach(t => t.dispose()); this.r.dispose(); this.r.domElement.remove(); this.tags.remove(); }
  size() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.r.setSize(w, h, false); for (const c of [this.cam, this.wcam]) c.aspect = w / h; this.pad = Math.min(72, h * .12); this.cam.setViewOffset(w, h, 0, this.pad / 2, w, h); this.wcam.updateProjectionMatrix(); /* keeps the house clear of the bottom toolbar */ const f = this.fitK(w / h, h); if (this.w && this.goal && this.orb) { const q = f / this.fk; if (Math.abs(q - 1) > .002) { this.goal.r *= q; this.orb.r *= q; } } this.fk = f; this.w = w; this.h = h; this.dirty = 1; }
  /* how far back the camera sits for a pane of this shape, so a narrower pane never crops the house */
  fitK(asp, h) { return 1 / Math.sin(Math.atan(Math.tan(this.cam.fov * Math.PI / 360) * Math.min(1 - Math.min(72, h * .12) / h, asp || 1))) * (asp < 1.1 ? 1.2 : 1); }
  clear() { if (this.g) { this.g.traverse(o => o.geometry && o.geometry.dispose()); this.s.remove(this.g); } }

  /* ---------- build ---------- */
  setModel(M) {
    this.clear(); this.M = M; const g = this.g = new T.Group(); this.s.add(g); const mesh = (b, m, o) => { const q = new T.Mesh(b.geo ? b.geo() : b, m); q.castShadow = !(o && o.nc); q.receiveShadow = !(o && o.nr); (o && o.to || g).add(q); return q; };
    const w = this.walls(M); this.wallMesh = mesh(w.wall, this.mat.wall); this.capMesh = mesh(w.cap, this.mat.cap, { nc: 1 });
    /* floors */
    this.floors = new T.Group(); g.add(this.floors); const fl = {};
    M.rooms.forEach(r => { const b = new B(), [ru, rv] = REP[r.fl]; r.rects.forEach(q => this.flat(b, q, 0, ru, rv)); const m = mesh(b, this.mat[r.fl], { to: this.floors, nc: 1 }); m.userData.room = r.id; });
    M.openings.forEach(o => { const W = M.walls.find(v => v.id === o.wall), q = W.hz ? [o.a, W.y0, o.b, W.y1] : [W.x0, o.a, W.x1, o.b], c = (o.a + o.b) / 2; if (o.sill > 0) return; const r = (W.hz ? M.roomAt(c, W.y0 - 3) : M.roomAt(W.x0 - 3, c)) || (W.hz ? M.roomAt(c, W.y1 + 3) : M.roomAt(W.x1 + 3, c)); if (r) this.flat(fl[r.fl] = fl[r.fl] || new B(), q, 0, ...REP[r.fl]); });
    for (const k in fl) mesh(fl[k], this.mat[k], { nc: 1 });
    const sl = new B(); M.rooms.forEach(r => r.rects.forEach(q => sl.box(q[0], q[1], -6, q[2], q[3], -.12, '#a9a7a1'))); M.walls.forEach(q => sl.box(q.x0, q.y0, -6, q.x1, q.y1, -.12, '#a9a7a1')); mesh(sl, this.mat.body);
    const st = new B(); M.site.forEach(q => { const { x0, y0, x1, y1 } = q; if (q.k === 'porch') st.box(x0, y0, -6, x1, y1, -1.5, '#c9c5bb'); if (q.k === 'terrace') { for (let x = x0; x < x1 - 1; x += 36) for (let y = y0; y < y1 - 1; y += 36) st.box(x + .4, y + .4, -6, Math.min(x1, x + 36) - .4, Math.min(y1, y + 36) - .4, -2, (x / 36 + y / 36 | 0) % 2 ? '#cfcabd' : '#c9c4b7'); } if (q.k === 'gwall') st.box(x0, y0, -6, x1, y1, 66, '#cdbd9d'); if (q.k === 'pergola') { for (let x = x0 + 4; x < x1; x += 24) st.box(x, y0 - 10, 104, x + 2.5, y1, 110, '#8a6748'); st.box(x0, y0 + 2, 97, x1, y0 + 6, 104, '#8a6748'); for (const x of [x0, (x0 + x1) / 2 - 2, x1 - 5]) st.box(x, y0 + 1.5, -6, x + 5, y0 + 6.5, 97, '#8a6748'); } if (q.k === 'court') { st.box(x0, y0, -6, x1, y1, -3, '#b9ad93'); for (let y = y0 + 12; y < y1 - 20; y += 30) st.box(x0 + 98, y, -3, x1 - 6, y + 24, -1.8, '#d5d0c4'); for (const [u, v, R, Z] of [[.3, .3, 30, 128], [.3, .78, 22, 92]]) { const X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * v; st.cyl(X, Y, -3, Z * .55, 2.4, 2.4, '#6b523b', .6); st.cyl(X, Y, Z * .42, Z * .72, R * .62, R * .62, '#7d9464', 1.55); st.cyl(X, Y, Z * .72, Z, R * .96, R * .96, '#8aa370', .35); st.cyl(X, Y, -3, 5, 15, 15, '#8d9a72', .8); } for (let i = 0; i < 9; i++) st.cyl(x0 + 9 + (i % 2) * 4, y0 + 14 + i * 26, -3, 14 + (i % 3) * 5, 7, 7, ['#7f8f68', '#94a37b', '#6f8060'][i % 3], .5); } if (q.k === 'beam') st.box(x0, y0, M.ceil - 9.5, x1, y1, M.ceil, PAL.ext); if (q.k === 'brick') st.box(x0, y0, -6, x1, y1, M.ceil - 6, PAL.brick); if (q.k === 'ac') { st.box(x0, y0, -5.5, x1, y1, 26, '#c3c2ba', .8); st.cyl((x0 + x1) / 2, (y0 + y1) / 2, 26, 26.4, 11, 11, '#5b5d5b'); } if (q.k === 'gas') st.box(x0 + 5, y0 + 9, 14, x1, y1 - 6, 34, '#a9aeac', 1); }); mesh(st, this.mat.body);
    /* contact shading where walls meet floors and ceilings */
    const ao = this.ao = new B(), wh = [1, 1, 1], dk = [.74, .73, .71]; M.solids.forEach(s => { const hz = s.w.hz; for (const [f, d] of hz ? [[s.y0, -1], [s.y1, 1]] : [[s.x0, -1], [s.x1, 1]]) { const m = hz ? M.roomAt((s.x0 + s.x1) / 2, f + d * 3) : M.roomAt(f + d * 3, (s.y0 + s.y1) / 2), a = hz ? s.x0 : s.y0, b = hz ? s.x1 : s.y1, P = (u, v, z) => hz ? [u, v, z] : [v, u, z]; if (m) ao.quad(P(a, f, .15), P(b, f, .15), P(b, f + d * 15, .15), P(a, f + d * 15, .15), [0, 0, 1], [dk, dk, wh, wh]); } }); mesh(ao, this.mat.ao, { nc: 1, nr: 1 });
    /* ceilings */
    this.ceil = new T.Group(); g.add(this.ceil); const cb = new B(); M.rooms.forEach(r => r.rects.forEach((q, i) => { if (/bath/.test(r.id) && Math.abs(q[0] - 80.8) < 1 && Math.abs(q[1] - 22.2) < 1) this.vault(cb, q, r.ceil, M.P.slope / 12); else if (r.vault) this.scissor(cb, r, q, M); else this.lid(cb, q, r.ceil, M); }));
    M.openings.forEach(o => { const W = M.walls.find(v => v.id === o.wall); if (o.head >= M.ceil) cb.quad(...(W.hz ? [[o.a, W.y0, M.ceil], [o.b, W.y0, M.ceil], [o.b, W.y1, M.ceil], [o.a, W.y1, M.ceil]] : [[W.x0, o.a, M.ceil], [W.x0, o.b, M.ceil], [W.x1, o.b, M.ceil], [W.x1, o.a, M.ceil]]), [0, 0, -1], [1, 1, 1]); }); mesh(cb, this.mat.ceil, { to: this.ceil });
    this.buildOpenings(M, mesh); this.buildFixtures(M, mesh); this.buildFurniture(M, mesh); this.buildRoof(M, mesh); this.buildDims(M); this.buildDiff(mesh);
    /* selection sheet */
    this.selG = new T.Group(); g.add(this.selG);
    const c = M.bounds, cx = (c.x0 + c.x1) / 24, cz = (c.y0 + c.y1) / 24, R = Math.hypot(c.x1 - c.x0, c.y1 - c.y0) / 24 + 4; this.c = new T.Vector3(cx, 2, cz); this.R = R;
    this.sun.position.set(cx - 42, 74, cz + 46); this.sun.target.position.set(cx, 0, cz); const k = this.sun.shadow.camera; k.left = k.bottom = -R; k.right = k.top = R; k.near = 10; k.far = 190; k.updateProjectionMatrix(); this.fill.position.set(cx + 60, 40, cz - 60); this.fill.target.position.set(cx, 0, cz);
    if (!this.fitted) { this.fitted = 1; this.preset('iso', 1); } this.blockers(); this.apply(); this.tagsBuild();
  }
  flat(b, q, z, ru, rv) { b.quad([q[0], q[1], z], [q[2], q[1], z], [q[2], q[3], z], [q[0], q[3], z], [0, 0, 1], [1, 1, 1], [[q[0] / ru, -q[1] / rv], [q[2] / ru, -q[1] / rv], [q[2] / ru, -q[3] / rv], [q[0] / ru, -q[3] / rv]]); }

  /* Vaulted ceiling on a 6 in grid, with upright faces where it meets a flat room */
  scissor(b, r, [x0, y0, x1, y1], M) {
    const W = [1, 1, 1], nx = Math.ceil((x1 - x0) / 6), ny = Math.ceil((y1 - y0) / 6), X = i => x0 + (x1 - x0) * i / nx, Y = j => y0 + (y1 - y0) * j / ny, z = (x, y) => M.ceilAt(r, x, y), P = (i, j) => [X(i), Y(j), z(X(i), Y(j))];
    const tri = (p, q, s) => { const e = [0, 1, 2].map(i => q[i] - p[i]), f = [0, 1, 2].map(i => s[i] - p[i]); let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = -Math.hypot(...n) * Math.sign(n[2] || 1); b.quad(p, q, s, s, n.map(v => v / l), W); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); if (Math.abs(a[2] + d[2] - c[2] - e[2]) < .01 || Math.abs(c[2] - e[2]) > Math.abs(a[2] - d[2])) { tri(a, c, d); tri(a, d, e); } else { tri(a, c, e); tri(c, d, e); } }
    const flat = r.ceil, up = (p, q, o, n) => { const t = M.rooms.find(s => s.rects.some(k => o[0] > k[0] && o[0] < k[2] && o[1] > k[1] && o[1] < k[3])); if (t && t.vault) return; const a = z(...p), c = z(...q); if (Math.max(a, c) < flat + .1) return; b.quad([...p, Math.min(flat, a)], [...q, Math.min(flat, c)], [...q, c], [...p, a], n, W); };
    for (let i = 0; i < nx; i++) { up([X(i), y0], [X(i + 1), y0], [(X(i) + X(i + 1)) / 2, y0 - .5], [0, 1, 0]); up([X(i), y1], [X(i + 1), y1], [(X(i) + X(i + 1)) / 2, y1 + .5], [0, -1, 0]); } for (let j = 0; j < ny; j++) { up([x0, Y(j)], [x0, Y(j + 1)], [x0 - .5, (Y(j) + Y(j + 1)) / 2], [1, 0, 0]); up([x1, Y(j)], [x1, Y(j + 1)], [x1 + .5, (Y(j) + Y(j + 1)) / 2], [-1, 0, 0]); }
  }
  /* flat ceiling, sloped where the roof comes down over a window bay */
  lid(b, [x0, y0, x1, y1], z, M) {
    const k = M.P.slope / 12, x = (x0 + x1) / 2, W = [1, 1, 1], n = Math.hypot(1, k), Q = (a, c, za, zc, N) => b.quad([x0, a, za], [x1, a, za], [x1, c, zc], [x0, c, zc], N, W), a = M.under(x, y0), c = M.under(x, y1); let s = y0, e = y1;
    if (z - a > 1.6) { s = Math.min(y1, y0 + (z - a) / k); Q(y0, s, a, a + (s - y0) * k, [0, k / n, -1 / n]); } if (z - c > 1.6) { e = Math.max(s, y1 - (z - c) / k); Q(e, y1, c + (y1 - e) * k, c, [0, -k / n, -1 / n]); } if (e > s + .01) Q(s, e, z, z, [0, 0, -1]);
  }

  /* Primary bath ceiling: rises 6:12 from the west and north walls and meets on a 45 degree hip (A1.1, A2.1) */
  vault(b, [x0, y0, x1, y1], z, k) {
    const dx = x1 - x0, dy = y1 - y0, m = Math.min(dx, dy), W = [1, 1, 1], n = Math.hypot(1, k), h = z + m * k, A = [k / n, 0, -1 / n], N = [0, k / n, -1 / n];
    if (dy <= dx) { b.quad([x0, y0, z], [x0, y1, z], [x0 + m, y1, h], [x0 + m, y1, h], A, W); b.quad([x0, y0, z], [x1, y0, z], [x1, y1, h], [x0 + m, y1, h], N, W); }
    else { b.quad([x0, y0, z], [x1, y0, z], [x1, y0 + m, h], [x1, y0 + m, h], N, W); b.quad([x0, y0, z], [x0, y1, z], [x1, y1, h], [x1, y0 + m, h], A, W); }
    b.quad([x0, y1, z], [x0 + m, y1, h], [x1, y1, h], [x1, y1, z], [0, -1, 0], W); b.quad([x1, y0, z], [x1, y0 + m, h], [x1, y1, h], [x1, y1, z], [-1, 0, 0], W);
  }

  /* Walls as one closed surface: solids are resolved on the exact coordinate grid, and only faces between solid and air are emitted. */
  walls(M) {
    const G = H.cells(M), X = G.X, bay = v => { for (let x = 80; x < 870; x += 12) if (M.under(x, v) < M.ceil - 1.6 && (M.roomAt(x, v) || M.walls.some(w => x >= w.x0 && x <= w.x1 && v >= w.y0 && v <= w.y1))) return true; return false; }, Y = G.Y.flatMap((v, i, a) => { const e = a[i + 1]; if (e === undefined || !bay((v + e) / 2)) return [v]; const n = Math.max(1, Math.ceil((e - v) / 4)); return Array.from({ length: n }, (_, j) => v + (e - v) * j / n); }), nx = X.length - 1, ny = Y.length - 1, sol = new Array(nx * ny).fill(null), tops = new Float32Array(nx * ny), zs = new Set([0, 5, 20]);
    M.walls.forEach(w => { for (let i = 0; i < nx; i++) { const x = (X[i] + X[i + 1]) / 2; if (x < w.x0 || x > w.x1) continue; for (let j = 0; j < ny; j++) { const y = (Y[j] + Y[j + 1]) / 2; if (y < w.y0 || y > w.y1) continue; const k = j * nx + i, u = w.hz ? x : y; if (!tops[k]) { let t = 0; for (let a = 0; a < 8; a++) { const r = M.roomAt(x + Math.cos(a * .7854) * 9, y + Math.sin(a * .7854) * 9); if (r) t = Math.max(t, r.ceil); } t = t || M.ceil; tops[k] = Math.min(t, Math.max(M.under(x, Y[j]), M.under(x, Y[j + 1]))); if (t - tops[k] < 1.6) tops[k] = t; } const o = w.open.find(q => u > q.a && u < q.b), top = tops[k]; zs.add(top); zs.add(top - 12); (sol[k] = sol[k] || []).push(...(o ? [[0, Math.min(o.sill, top)], [Math.min(o.head, top), top]] : [[0, top]])); if (o) { zs.add(o.sill); zs.add(o.head); } } } });
    const Z = [...zs].sort((a, b) => a - b), nz = Z.length - 1, S = (i, j, k) => { if (i < 0 || j < 0 || i >= nx || j >= ny || k < 0 || k >= nz) return false; const s = sol[j * nx + i]; if (!s) return false; const m = (Z[k] + Z[k + 1]) / 2; return s.some(q => m > q[0] && m < q[1]); };
    const wall = new B(), cap = new B(), pick = { in: col(PAL.wall), out: col(PAL.ext), rev: col(PAL.trim), base: col(PAL.trim) }, ck = col(PAL.cap);
    const sh = (c, z, t) => { const s = z < 20 ? .87 + .13 * z / 20 : z > t - 12 ? .95 + .05 * (t - z) / 12 : 1; return [c[0] * s, c[1] * s, c[2] * s]; };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const at = j * nx + i; if (!sol[at]) continue; const x0 = X[i], x1 = X[i + 1], y0 = Y[j], y1 = Y[j + 1], t = tops[at];
      const nb = [[i - 1, j, [-1, 0, 0], [x0, y0], [x0, y1]], [i + 1, j, [1, 0, 0], [x1, y0], [x1, y1]], [i, j - 1, [0, -1, 0], [x0, y0], [x1, y0]], [i, j + 1, [0, 1, 0], [x0, y1], [x1, y1]]].map(q => { const [a, b] = q, inb = a >= 0 && b >= 0 && a < nx && b < ny; const kind = inb && sol[b * nx + a] ? 'rev' : inb && M.roomAt((X[a] + X[a + 1]) / 2, (Y[b] + Y[b + 1]) / 2) ? 'in' : 'out'; return [...q, kind]; });
      for (const [u, v, n, p, q, kind] of nb) for (let k = 0; k < nz; k++) { if (!S(i, j, k) || S(u, v, k)) continue; const a = Z[k]; let m = k; while (m + 1 < nz && S(i, j, m + 1) && !S(u, v, m + 1) && Z[m + 1] !== 5 && Z[m + 1] !== 20 && Math.abs(Z[m + 1] - t + 12) > .01) m++; const b = Z[m + 1]; k = m; const c = kind === 'in' && b <= 5 ? pick.base : pick[kind], lo = kind === 'rev' ? c : sh(c, a, t), hi = kind === 'rev' ? c : sh(c, b, t); wall.quad([...p, a], [...q, a], [...q, b], [...p, b], n, [lo, lo, hi, hi]); }
      for (let k = 0; k < nz; k++) { if (!S(i, j, k)) continue; const a = Z[k], b = Z[k + 1];
        if (!S(i, j, k + 1)) (b >= t - .01 ? cap : wall).quad([x0, y0, b], [x1, y0, b], [x1, y1, b], [x0, y1, b], [0, 0, 1], b >= t - .01 ? ck : pick.rev);
        if (k > 0 && !S(i, j, k - 1)) wall.quad([x0, y0, a], [x1, y0, a], [x1, y1, a], [x0, y1, a], [0, 0, -1], pick.rev); } }
    return { wall, cap };
  }

  buildOpenings(M, mesh) {
    const tb = new B(), gb = new B(); this.doors = new T.Group(); this.g.add(this.doors); this.leaves = [];
    M.openings.forEach(o => {
      const w = M.walls.find(v => v.id === o.wall), s0 = w.hz ? w.y0 : w.x0, s1 = w.hz ? w.y1 : w.x1, m = (s0 + s1) / 2, { a, b, sill, head } = o, wd = b - a, bx = (u0, v0, z0, u1, v1, z1, c) => w.hz ? tb.box(u0, v0, z0, u1, v1, z1, c) : tb.box(v0, u0, z0, v1, u1, z1, c);
      if (o.k === 'fire') { return; }
      const T0 = o.k === 'garage' ? '#f1efe9' : PAL.trim; for (const [f, d] of [[s0, -1], [s1, 1]]) { const v0 = d < 0 ? f - .7 : f, v1 = d < 0 ? f : f + .7, z = sill > 0 ? sill - 3 : 0; const tp = Math.min(head + 3, M.ceil - .2); bx(a - 3, v0, z, a, v1, tp, T0); bx(b, v0, z, b + 3, v1, tp, T0); if (head < M.ceil - 3) bx(a - 3, v0, head, b + 3, v1, tp, T0); if (sill > 0) bx(a - 4, d < 0 ? f - 1.8 : f, sill - 1.2, b + 4, d < 0 ? f : f + 1.8, sill, T0); }
      const pane = (u0, u1, z0, z1, v) => { bx(u0, v - .9, z0, u0 + 1.8, v + .9, z1, PAL.dark); bx(u1 - 1.8, v - .9, z0, u1, v + .9, z1, PAL.dark); bx(u0, v - .9, z0, u1, v + .9, z0 + 1.8, PAL.dark); bx(u0, v - .9, z1 - 1.8, u1, v + .9, z1, PAL.dark); const q = w.hz ? [[u0, v, z0], [u1, v, z0], [u1, v, z1], [u0, v, z1]] : [[v, u0, z0], [v, u1, z0], [v, u1, z1], [v, u0, z1]]; gb.quad(...q, w.hz ? [0, 1, 0] : [1, 0, 0], [1, 1, 1]); };
      if (/win/.test(o.k)) { let u = a; const tr = o.tr && o.tr > sill + 8 && o.tr < head - 8 ? o.tr : 0; H.lights(o).forEach(v => { pane(u, v, sill, tr || head, m); u = v; }); if (tr) { pane(a, (a + b) / 2, tr, head, m); pane((a + b) / 2, b, tr, head, m); } }
      if (o.k === 'slide') {
        const N = o.np || 2, v = wd / N, W2 = v + 2, z = head, k = PAL.dark; const move = (u, dir) => { const L = new T.Group(), q = new B(); q.box(0, -.9, 0, 1.8, .9, z, k); q.box(W2 - 1.8, -.9, 0, W2, .9, z, k); q.box(0, -.9, 0, W2, .9, 1.8, k); q.box(0, -.9, z - 1.8, W2, .9, z, k); const f = new T.Mesh(q.geo(), this.mat.trim), gl = new B(); gl.quad([0, 0, 0], [W2, 0, 0], [W2, 0, z], [0, 0, z], [0, 1, 0], [1, 1, 1]); f.castShadow = true; L.add(f, new T.Mesh(gl.geo(), this.mat.glass)); this.leaf(L, o, w, u, m + 1, 0, { slide: dir * (v - 5) }); };
        pane(a, a + v + 1, 0, head, m - 1); if (N === 4) { pane(b - v - 1, b, 0, head, m - 1); move(a + v - 2, -1); move(a + 2 * v, 1); } else move(a + v - 2, -1);
      }
      if (o.k === 'garage') { const v0 = s0 - 1, n = 4, h = head / n; for (let i = 0; i < n; i++) { bx(a, v0, i * h + .4, b, v0 + 2, (i + 1) * h - .4, '#efede7'); const c = Math.round(wd / 26); for (let j = 0; j < c; j++) { const u = a + wd * (j + .5) / c; bx(u - 9, v0 + 2, i * h + 5, u + 9, v0 + 2.5, (i + 1) * h - 5, '#e2dfd7'); } } }
      const door = len => { if (o.gl) { const q = new B(), k = o.id === 'D1' ? '#6b4a33' : PAL.dark, t = head - .6, u = Math.min(4.2, len * .16); q.box(.2, -.8, .6, u, .8, t, k); q.box(len - u, -.8, .6, len - .2, .8, t, k); q.box(u, -.8, .6, len - u, .8, 7, k); q.box(u, -.8, t - 4.5, len - u, .8, t, k); for (const s of [-1, 1]) q.box(len - u + .8, s < 0 ? -3 : .8, 30, len - u + 2, s < 0 ? -.8 : 3, 54, '#77736a'); const g = new B(); g.quad([u, 0, 7], [len - u, 0, 7], [len - u, 0, t - 4.5], [u, 0, t - 4.5], [0, 1, 0], [1, 1, 1]); const a = new T.Mesh(q.geo(), this.mat.trim), c = new T.Mesh(g.geo(), this.mat.glass), G = new T.Group(); a.castShadow = true; G.add(a, c); return G; } const q = new B(), fr = o.id === 'D1', c = fr ? '#6b4a33' : '#f7f5ef', c2 = fr ? '#7a573e' : '#ebe8df'; q.box(.2, -.8, .6, len - .2, .8, head - .6, c); const iw = len - 9; if (iw > 6) for (const [z0, z1] of [[9, head * .42], [head * .42 + 6, head - 7]]) for (const s of [-1, 1]) q.box(4.5, s < 0 ? -1.05 : .8, z0, 4.5 + iw, s < 0 ? -.8 : 1.05, z1, c2); for (const s of [-1, 1]) q.cyl(len - 2.6, 36, s * .8, s * 3, 1.1, 1.1, '#77736a', 1, 'y'); const M3 = new T.Mesh(q.geo(), this.mat.trim); M3.castShadow = M3.receiveShadow = true; const G = new T.Group(); G.add(M3); return G; };
      const sg = o.into === 's' || o.into === 'e' ? 1 : -1, face = (sg > 0 ? s1 : s0) - sg * .8;
      if (o.k === 'door') this.leaf(door(wd), o, w, o.hinge === 'a' ? a : b, face, o.hinge === 'a' ? 1 : -1, {});
      if (o.k === 'dbl') { this.leaf(door(wd / 2), o, w, a, face, 1, {}); this.leaf(door(wd / 2), o, w, b, face, -1, {}); }
      if (o.k === 'pocket') this.leaf(door(wd), o, w, a, m, 0, { slide: wd - 3 });
    });
    mesh(tb, this.mat.trim); this.glass = mesh(gb, this.mat.glass, { nc: 1, nr: 1 });
    /* firebox linings, and the brick chimney around the living room firebox */
    const f = new B(), k = '#33312e'; const fb = (o, back) => { const w = M.walls.find(q => q.id === o.wall), d = Math.sign(back - w.x0), x0 = d > 0 ? w.x1 : back, x1 = d > 0 ? back : w.x0, y0 = o.a, y1 = o.b, m = (y0 + y1) / 2, c = (x0 + x1) / 2; f.box(x0, y0, 0, x1, y1, o.sill, '#57544e'); f.box(d > 0 ? x1 - 1 : x0, y0, o.sill, d > 0 ? x1 : x0 + 1, y1, o.head, k); f.box(x0, y0 - 1, o.sill, x1, y0, o.head, k); f.box(x0, y1, o.sill, x1, y1 + 1, o.head, k); f.box(x0, y0 - 1, o.head, x1, y1 + 1, o.head + 2, k); for (const i of [-1, 0, 1]) f.box(c + i * 2.6 - 1.2, m - 10 + i, o.sill + 1, c + i * 2.6 + 1.2, m + 10 + i, o.sill + 3.6 + (i ? 0 : 2), '#6b4a30'); };
    M.openings.filter(o => o.k === 'fire').forEach(o => { const w = M.walls.find(q => q.id === o.wall); fb(o, o.id === 'FP1' ? w.x1 + 14 : w.x0 - 14); });
    const c = M.site.find(q => q.k === 'chimney'), o = M.openings.find(q => q.id === 'FP1'); if (c && o) { const br = PAL.brick, h = M.ceil, z = o.head + 2; f.box(c.x0, c.y0, -6, c.x1, o.a - 1, h, br); f.box(c.x0, o.b + 1, -6, c.x1, c.y1, h, br); f.box(c.x0 + 14, o.a - 1, -6, c.x1, o.b + 1, h, br); f.box(c.x0, o.a - 1, z, c.x0 + 14, o.b + 1, h, br); }
    mesh(f, this.mat.body);
  }
  leaf(G, o, w, u, v, dir, x) {
    const P = new T.Group(); P.add(G); P.position.set((w.hz ? u : v) * F, 0, (w.hz ? v : u) * F); const th = d => w.hz ? (d >= 0 ? 0 : Math.PI) : (d >= 0 ? -Math.PI / 2 : Math.PI / 2), t0 = th(dir), t1 = { n: Math.PI / 2, s: -Math.PI / 2, e: 0, w: Math.PI }[o.into];
    let d = x.slide === undefined ? t1 - t0 : 0; while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; P.rotation.y = t0; this.doors.add(P); G.traverse(q => q.userData.door = o.id); this.leaves.push({ P, id: o.id, t0, d: d * .95, slide: x.slide, hz: w.hz, base: P.position.clone(), k: this.isOpen(o.id) ? 1 : 0 }); this.pose(this.leaves[this.leaves.length - 1]);
  }
  isOpen(id) { return this.doorState[id] === undefined ? this.L.doors !== false : this.doorState[id]; }
  pose(l) { if (l.slide !== undefined) { l.P.position.copy(l.base); l.P.position[l.hz ? 'x' : 'z'] += l.slide * F * l.k; } else l.P.rotation.y = l.t0 + l.d * l.k; }

  buildFixtures(M, mesh) {
    const b = new B(), g = new B(); this.fixG = new T.Group(); this.g.add(this.fixG); const R = { s: 0, w: 1, n: 2, e: 3 };
    M.fixtures.forEach(f => {
      const w = f.x1 - f.x0, d = f.y1 - f.y0, q = R[f.face || 's'], W = q & 1 ? d : w, D = q & 1 ? w : d, x = W / 2, y = D / 2; b.at((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, q);
      const doors = (z0, z1, st) => { const n = Math.max(1, Math.round(W / (st || 20))); for (let i = 0; i < n; i++) b.box(-x + W * i / n + .5, y - .1, z0, -x + W * (i + 1) / n - .5, y + .6, z1, '#f3f0e7'); };
      switch (f.k) {
        case 'base': b.box(-x, -y, 4, x, y - 1, 34.5, PAL.cabL); b.box(-x, -y, 0, x, y - 4, 4, PAL.dark); b.at(b.x, b.y, q); { const s = y; y1(s - 1, 5, 27, 33.8); } b.box(-x, -y, 34.5, x, y + .8, 36, PAL.top); break;
        case 'island': { const o = 12; b.box(-x + 1, -y + o, 4, x - 1, y - 1, 34.5, '#59645f'); b.box(-x + 3, -y + o + 2, 0, x - 3, y - 4, 4, PAL.dark); { const n = Math.max(2, Math.round(W / 22)); for (let i = 0; i < n; i++) b.box(-x + 1.4 + (W - 2) * i / n, y - 1, 5, -x + .6 + (W - 2) * (i + 1) / n, y - .4, 33.8, '#66736d'); } b.box(-x, -y, 34.5, x, y, 36.5, '#ece9e2', .3); for (const s of [-1, 1]) b.box(s > 0 ? x - 2.2 : -x, -y, 0, s > 0 ? x : -x + 2.2, y, 34.5, '#ece9e2');
          const N = W > 118 ? 3 : 2; for (let i = 0; i < N; i++) { const u = (i - (N - 1) / 2) * W / (N + .35); b.cyl(u, -1, 66, 76, 7.5, 7.5, '#2f3231', .35); b.cyl(u, -1, 65.6, 66, 6.6, 6.6, '#fff3d6'); b.cyl(u, -1, 76, M.ceil - .3, .25, .25, '#2f3231'); } break; }
        case 'range': { b.box(-x + .3, -y, 4, x - .3, y - 1.4, 35.6, PAL.steel); b.box(-x + .3, -y, 0, x - .3, y - 4, 4, PAL.dark); b.box(-x + 2, y - 1.4, 10, x - 2, y - .6, 27, '#2a2c2c'); b.box(-x + 3, y - .6, 27.6, x - 3, y + 1, 28.8, '#d5d8d8'); b.box(-x + .3, y - 1.4, 30, x - .3, y - .2, 35.6, '#c7cbcc'); b.box(-x + .3, -y, 35.6, x - .3, y - 1, 36.4, '#232423'); const n = W > 40 ? 3 : 2; for (let i = 0; i < n; i++) { for (const v of [-6, 5]) b.cyl(-x + W * (i + .5) / n, v - 1, 36.4, 37.6, 4.2, 4.2, '#3d3e3d'); for (const s of [-.25, .25]) b.cyl(-x + W * (i + .5 + s) / n, 33, y - .2, y + 1, 1, 1, '#2a2c2c', 1, 'y'); } b.box(-x, -y, 36.4, x, -y + .6, 66, '#dcd9d0'); break; }
        case 'stack': for (const z of [0, 38.5]) { b.box(-x, -y, z + 1, x, y, z + 38, PAL.white, .5); b.cyl(0, z + 20, y, y + .8, 8.5, 8.5, '#c9cccc', 1, 'y'); b.cyl(0, z + 20, y + .8, y + 1, 6.4, 6.4, '#40474a', 1, 'y'); } break;
        case 'lockers': { const n = Math.max(2, Math.round(W / 19)); b.box(-x, -y, 0, x, y, 16, PAL.woodL); b.box(-x, -y, 16, x, y + .6, 17.6, PAL.wood); b.box(-x, -y, 17.6, x, -y + .8, 84, '#8f9a92'); b.box(-x, -y, 70, x, y - 3, 71.2, '#8f9a92'); b.box(-x, -y, 83, x, y - 3, 84, '#8f9a92'); for (let i = 0; i <= n; i++) { const u = Math.min(x - 1, -x + W * i / n - (i ? .5 : 0)); b.box(u, -y, 17.6, u + 1, y - 3, 84, '#8f9a92'); } for (let i = 0; i < n; i++) { const u = -x + W * (i + .5) / n; b.box(u - .6, -y + .8, 60, u + .6, -y + 3, 61.4, PAL.dark); if (i % 2 === 0) b.box(u - 5, -y + 2, 34, u + 5, -y + 6, 60, ['#46606a', '#a8744a'][i / 2 % 2], 1); else b.box(u - 6, -y + 2, 71.2, u + 6, y - 5, 79, '#c9a57a'); } break; }
        case 'sink1': b.box(-x + 1, -y + 2, 36, x - 1, y - 1, 36.25, '#8f9495'); b.box(-x + 2.4, -y + 3.4, 36.2, x - 2.4, y - 2.4, 36.35, '#686d6e'); b.cyl(0, -y + 1, 36, 47, .5, .5, PAL.steel); b.box(-.5, -y + 1, 46.4, .5, -y + 8, 47.2, PAL.steel); break;
        case 'dressi': b.box(-x, -y, 3, x, y, 38, PAL.cabL); y1(y, 4, 14, 0); y1(y, 15, 25, 0); y1(y, 26, 37, 0); b.box(-x - .4, -y, 38, x + .4, y + .8, 39.2, '#ece9e2'); break;
        case 'sky': break;
        case 'upper': b.box(-x, -y, 54, x, y, 84, PAL.cabL); doors(54.6, 83.4); break;
        case 'tall': b.box(-x, -y, 0, x, y, 84, PAL.cabL); doors(4, 50, 30); doors(51, 83.4, 30); break;
        case 'fridge': b.box(-x, -y, 1, x, y - 3, 70, '#9da1a2'); b.box(-x, y - 3, 2, -.3, y, 69.5, PAL.steel); b.box(.3, y - 3, 2, x, y, 69.5, PAL.steel); b.box(-3, y, 28, -1.8, y + 1.4, 58, '#d5d8d8'); b.box(1.8, y, 28, 3, y + 1.4, 58, '#d5d8d8'); break;
        case 'cooktop': b.box(-x, -y + 1, 36, x, y - 2, 36.7, '#1f1f1e'); for (const u of [-11.5, 0, 11.5]) for (const v of [-5, 4]) b.cyl(u, v, 36.7, 37.8, 3.8, 3.8, '#3a3a38'); break;
        case 'hood': b.box(-x, -y, 66, x, y, 70, PAL.steel); b.box(-9, -y + 2, 70, 9, -y + 14, M.ceil - .2, PAL.steel); break;
        case 'oven': b.box(-x, -y, 0, x, y, 84, PAL.cabL); for (const z of [20, 47]) { b.box(-x + 2, y, z, x - 2, y + .8, z + 25, '#1f1f1e'); b.box(-x + 5, y + .8, z + 20, x - 5, y + 2, z + 21.2, '#d5d8d8'); } b.box(-x + 1, y, 4, x - 1, y + .6, 18, '#f3f0e7'); b.box(-x + 1, y, 74, x - 1, y + .6, 83, '#f3f0e7'); break;
        case 'heater': b.box(-x, -y, 0, x, y, 18, '#d8d3c7'); b.cyl(0, 0, 18, 76, 11, 11, '#dcdedd'); b.cyl(0, 0, 76, M.ceil - .2, 2, 2, '#a9aeac'); break;
        case 'freetub': if (f.hz) { b.cyl(0, 0, 0, 23, x * .9, y * .86, PAL.white, 1.1); b.cyl(0, 0, 23, 23.2, x * .88, y * .78, '#dfe5e4'); b.box(-1, y - 1, 0, 1, y + 1, 34, PAL.steel); b.box(-1, y - 9, 32.6, 1, y + 1, 34, PAL.steel); break; } b.cyl(0, 0, 0, 22, x * .9, y * .84, PAL.white, 1.1); b.cyl(0, 0, 22, 22.2, x * .9, y * .8, '#dfe5e4'); b.box(-1, -y - .5, 0, 1, -y + 1.5, 32, PAL.steel); b.box(-1, -y - .5, 31, 1, -y + 9, 32.4, PAL.steel); break;
        case 'bigtub': b.box(-x, -y, 0, x, y, 20, '#e4e0d6'); b.cyl(-3, 0, 20, 21.4, x * .84, y * .85, PAL.white); b.cyl(-3, 0, 21.4, 21.6, x * .7, y * .7, '#d3dcdb'); break;
        case 'sink2': for (const s of [-1, 1]) { b.box(s * x / 2 - x / 2 + .8, -y + 3, 36, s * x / 2 + x / 2 - .8, y - 2, 36.25, '#8f9495'); b.box(s * x / 2 - x / 2 + 2.2, -y + 4.4, 36.2, s * x / 2 + x / 2 - 2.2, y - 3.4, 36.35, '#686d6e'); } b.cyl(0, -y + 1.6, 36, 47, .6, .6, PAL.steel); b.box(-.5, -y + 1.6, 46.4, .5, -y + 8, 47.3, PAL.steel); break;
        case 'dish': b.box(-x, y - 1.6, 4, x, y - .2, 34, PAL.steel); b.box(-x + 3, y - .2, 29, x - 3, y + 1, 30.2, '#d5d8d8'); break;
        case 'washer': b.box(-x, -y, 1, x, y, 38, PAL.white, .8); b.cyl(0, 19, y, y + .8, 8.5, 8.5, '#c9cccc', 1, 'y'); b.cyl(0, 19, y + .8, y + 1, 6.4, 6.4, '#40474a', 1, 'y'); b.box(-x + 2, y, 33, x - 2, y + .3, 36.4, '#dcdedd'); break;
        case 'tub': { const h = 20, t = 3, X0 = f.deck ? -x - 4 : -x, Y0 = f.deck ? -y - 4 : -y, k = PAL.white; b.box(X0, Y0, 0, -X0, -y + t, h, k); b.box(X0, y - t, 0, -X0, -Y0, h, k); b.box(X0, -y + t, 0, -x + t, y - t, h, k); b.box(x - t, -y + t, 0, -X0, y - t, h, k); b.box(-x + t, -y + t, 0, x - t, y - t, 6, '#eef0ef'); const fx = -x + t / 2; b.cyl(fx, 0, h, h + 5, .7, .7, PAL.steel); b.box(fx, -.5, h + 4.4, fx + 6, .5, h + 5.2, PAL.steel); break; }
        case 'wc': b.box(-x, -y, 14, x, -y + 8, 30, PAL.white, 1); b.cyl(0, 2, 0, 14, 5, 7, PAL.white, 1.2); b.cyl(0, 3.5, 13, 16, 7, 10, PAL.white); b.cyl(0, 3.5, 16, 16.8, 7.2, 10.2, '#efeeea'); break;
        case 'vanity': b.box(-x, -y, 4, x, y - 1, 32, PAL.cabL); b.box(-x, -y, 0, x, y - 3, 4, PAL.dark); y1(y - 1, 5, 31, 0); b.box(-x, -y, 32, x, y + .6, 33.5, '#e7e6e2'); for (const at of f.at) { const nb = f.at.length, u = (at - .5) * W * (q === 3 ? -1 : 1); b.cyl(u, .8, 33.5, 34.3, 8, Math.min(6, D * .32), PAL.white); b.cyl(u, .8, 34.3, 34.4, 6.6, Math.min(4.8, D * .26), '#cfd3d2'); b.cyl(u, -y + 1.6, 33.5, 39, .5, .5, PAL.steel); b.box(u - Math.min(15, W / nb / 2 - 3), -y, 42, u + Math.min(15, W / nb / 2 - 3), -y + .9, 76, PAL.dark); b.box(u - Math.min(14, W / nb / 2 - 4), -y + .9, 43, u + Math.min(14, W / nb / 2 - 4), -y + 1.1, 75, '#cfdbde'); } break;
        case 'shower': { b.box(-x, -y, 0, x, y, f.low ? .8 : 3, '#e9e9e6'); b.cyl(0, 0, f.low ? .8 : 3, f.low ? 1 : 3.2, 2, 2, PAL.steel); const z0 = f.low ? .8 : 3, mx = (f.x0 + f.x1) / 2, my = (f.y0 + f.y1) / 2; g.at(0, 0, 0); b.at(0, 0, 0);
          [[f.x0, f.y0, f.x1, f.y0, mx, f.y0 - 3], [f.x0, f.y1, f.x1, f.y1, mx, f.y1 + 3], [f.x0, f.y0, f.x0, f.y1, f.x0 - 3, my], [f.x1, f.y0, f.x1, f.y1, f.x1 + 3, my]].forEach(([a, c, d, e, u, v]) => { if (!M.roomAt(u, v)) return; const hz = c === e, cut = f.low && hz ? .6 : 1, d1 = hz ? d : a, a1 = hz ? d - (d - a) * cut : a; g.quad([a1, c, z0], [d1, e, z0], [d1, e, 78], [a1, c, 78], hz ? [0, 1, 0] : [1, 0, 0], [1, 1, 1]); b.box(a1 - (hz ? 0 : .5), c - (hz ? .5 : 0), 77.4, d1 + (hz ? 0 : .5), e + (hz ? .5 : 0), 78.6, PAL.dark); }); break; }
        case 'curb': b.box(-x, -y, 0, x, y, 4.5, '#dcdad4'); break;
        case 'hearth': b.box(-x, -y, 0, x, y, 6, PAL.stone, .4); break;
        case 'rod': { b.box(-x, -y, 66, x, y - 8, 67.2, PAL.trim); b.box(-x, y - 6, 62.6, x, y - 4.8, 63.8, PAL.steel);  { const r2 = rnd(Math.round(f.x0 * 3 + f.y0 * 5) + 11), pal = ['#46606a', '#d8d1c0', '#8a8d88', '#a8744a', '#e8e4da', '#3b3d3d', '#7d8a86', '#b9b3a6']; for (let u = -x + 2; u < x - 3;) { const w2 = 1.6 + r2() * 1.6; if (r2() > .16) b.box(u, y - 14 < -y + 1 ? -y + 1 : -y + 2, 62 - 24 - r2() * 14, u + w2, y - 1, 62, pal[Math.floor(r2() * 8)], .4); u += w2 + .7; } }} break;
        case 'shelves': { const r2 = rnd(Math.round(f.x0 * 7 + f.y0) + 3), pal = ['#c9a57a', '#8f9a92', '#d8d1c0', '#a8744a', '#e8e4da', '#6f7a66']; for (const z of [14, 30, 46, 62, 78]) { b.box(-x, -y, z, x, y, z + 1, PAL.trim); for (let u = -x + 3; u < x - 6 && z < 78;) { const w2 = 4 + r2() * 9, h2 = 5 + r2() * 7; if (r2() > .25) b.box(u, -y + 1.5, z + 1, Math.min(x - 1, u + w2), y - 1.5 - r2() * 3, z + 1 + h2, pal[Math.floor(r2() * 6)], .4); u += w2 + 1 + r2() * 3; } } } break;
      }
      function y1(v, z0, z1, dz) { const n = Math.max(1, Math.round(W / 20)); for (let i = 0; i < n; i++) { const p = -x + W * i / n + .4, r = -x + W * (i + 1) / n - .4; b.box(p, v, z0, r, v + .7, z1, '#f3f0e7'); if (dz) b.box(p, v, z1 + .7, r, v + .7, dz, '#f3f0e7'); } }
    });
    { const e = new B(); M.fixtures.filter(f => f.k === 'hood' || f.k === 'island').forEach(f => { const r = M.rooms.find(q => q.id === f.room); if (!r || !r.vault) return; const x = (f.x0 + f.x1) / 2, y = (f.y0 + f.y1) / 2, z = M.ceilAt(r, x, y); if (z < M.ceil + 1) return; if (f.k === 'hood') { const q = R[f.face || 's']; e.at(x, y, q); const D = q & 1 ? f.x1 - f.x0 : f.y1 - f.y0; e.box(-9, -D / 2 + 2, M.ceil - .3, 9, -D / 2 + 14, z, PAL.steel); } else { const v = f.y1 - f.y0 > f.x1 - f.x0, W = v ? f.y1 - f.y0 : f.x1 - f.x0, N = W > 118 ? 3 : 2; e.at(0, 0, 0); const q = R[f.face]; const [ox, oy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][q]; for (let i = 0; i < N; i++) { const u = (i - (N - 1) / 2) * W / (N + .35); e.cyl(x + (v ? 0 : u) + ox, y + (v ? u : 0) + oy, M.ceil - .3, M.ceilAt(r, x, y), .25, .25, '#2f3231'); } } }); mesh(e, this.mat.body, { to: this.ceil }); } mesh(b, this.mat.body, { to: this.fixG }); mesh(g, this.mat.glass, { to: this.fixG, nc: 1, nr: 1 });
  }

  buildFurniture(M, mesh) {
    const b = new B(); this.furG = new T.Group(); this.g.add(this.furG); const legs = (x, y, h, c, t) => { t = t || 1; for (const s of [-1, 1]) for (const v of [-1, 1]) b.box(s * x - t, v * y - t, 0, s * x + t, v * y + t, h, c); };
    const chair = (cx, cy, r, X, Y, R) => { const c = [1, 0, -1, 0][R & 3], s = [0, 1, 0, -1][R & 3]; b.at(X + cx * c - cy * s, Y + cx * s + cy * c, (R + r) & 3); legs(7, 7, 17, PAL.woodL, .7); b.box(-8.5, -8.5, 17, 8.5, 8.5, 19, '#d9cbb4', .6); b.box(-8.5, -8.8, 19, 8.5, -7.4, 33, PAL.woodL); };
    M.furn.forEach(f => {
      const x = f.w / 2, y = f.d / 2; b.at(f.x, f.y, f.r);
      switch (f.k) {
        case 'rug': case 'runner': b.box(-x, -y, 0, x, y, .5, f.k === 'rug' ? PAL.rug : '#b9b1a1'); b.box(-x + 4, -y + 4, .5, x - 4, y - 4, .55, f.k === 'rug' ? '#ddd5c5' : '#a89f8e'); break;
        case 'sofa': { const k = f.room === 'family' ? PAL.fab : '#c9c1b1'; b.box(-x, -y, 3, x, y - 1, 12, k); b.box(-x, -y, 12, x, -y + 9, 31, k, 1.6); b.box(-x, -y, 12, -x + 7, y, 23, k, 1.4); b.box(x - 7, -y, 12, x, y, 23, k, 1.4); const n = Math.round(f.w / 30), W = (f.w - 14) / n; for (let i = 0; i < n; i++) { b.box(-x + 7 + i * W + .4, -y + 9, 12, -x + 7 + (i + 1) * W - .4, y, 18, f.room === 'family' ? '#b7bab4' : '#d6cfc0', 1.4); b.box(-x + 7 + i * W + 1, -y + 8.4, 18, -x + 7 + (i + 1) * W - 1, -y + 14, 30, f.room === 'family' ? '#b7bab4' : '#d6cfc0', 1.6); } break; }
        case 'chair': { const k = { family: '#8a6a4c', living: '#59666a', office: '#8a8d88', pbed: '#c7bfae' }[f.room] || PAL.fab; legs(x - 3, y - 3, 7, PAL.dark, .7); b.box(-x + 2, -y + 2, 7, x - 2, y, 16, k, 1.4); b.box(-x + 1, -y, 7, x - 1, -y + 7, 31, k, 2); b.box(-x, -y + 2, 7, -x + 5, y - 1, 22, k, 1.2); b.box(x - 5, -y + 2, 7, x, y - 1, 22, k, 1.2); break; }
        case 'coffee': legs(x - 2, y - 2, 15, PAL.dark, .6); b.box(-x, -y, 15, x, y, 16.6, PAL.wood); b.box(-9, -5, 16.6, 3, 4, 18, '#e8e4da'); b.box(-8, -4, 18, 2, 3, 19, '#46606a'); break;
        case 'media': b.box(-x, -y, 6, x, y, 22, PAL.wood); legs(x - 4, y - 3, 6, PAL.dark, .7); b.box(-27, -1.2, 24, 27, .6, 56, '#161616'); b.box(-8, -3, 22, 8, 3, 22.8, '#161616'); break;
        case 'stool': legs(5, 5, 24, PAL.dark, .5); b.cyl(0, 0, 24, 26, x, x, PAL.woodL); break;
        case 'round': b.cyl(0, 0, 0, 1.4, 12, 12, PAL.dark); b.cyl(0, 0, 1.4, 28, 1.8, 1.8, PAL.dark); b.cyl(0, 0, 28, 29.4, x, x, '#e6e1d6'); [0, 1, 2, 3].forEach(i => chair([0, 25, 0, -25][i], [-25, 0, 25, 0][i], [0, 1, 2, 3][i], f.x, f.y, f.r)); break;
        case 'dining': legs(x - 4, y - 5, 28, PAL.wood, 1.4); b.box(-x, -y, 28, x, y, 29.8, PAL.wood); b.cyl(0, 0, 29.8, 36, 4, 4, '#e8e4da', 1.35); { const N = Math.floor(f.d / 26), S = f.d / N; for (const s of [-1, 1]) for (let i = 0; i < N; i++) chair(s * (x + 4), (i - (N - 1) / 2) * S, s < 0 ? 3 : 1, f.x, f.y, f.r); } break;
        case 'buffet': case 'dresser': { const h = f.k === 'buffet' ? 34 : 32; b.box(-x, -y, 4, x, y, h, PAL.wood); legs(x - 2, y - 2, 4, PAL.dark); const n = Math.round(f.w / 20); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) b.box(-x + f.w * i / n + .6, y, 5 + j * (h - 6) / 3, -x + f.w * (i + 1) / n - .6, y + .5, 4 + (j + 1) * (h - 6) / 3 + .4, '#b58a5f'); break; }
        case 'piano': b.box(-x, -y, 0, x, -y + 13, 48, '#1d1c1b', .6); b.box(-x, -y + 13, 24, x, y, 29, '#1d1c1b'); b.box(-x + 3, -y + 14, 29, x - 3, y - 1, 29.5, '#f4f2ec'); b.box(-12, y + 8, 0, 12, y + 19, 19, '#1d1c1b', .8); break;
        case 'bench': legs(x - 3, y - 2, 16, PAL.wood, 1); b.box(-x, -y, 16, x, y, 18, PAL.woodL, .5); break;
        case 'bench2': legs(x - 3, y - 3, 34, '#8a8173', 1.8); b.box(-x, -y, 34, x, y, 36, PAL.woodL); b.box(-x + 4, -y + 3, 8, x - 4, y - 3, 9, '#8a8173'); b.box(-40, -6, 9, -20, 8, 22, '#7b3b32'); b.box(8, -6, 9, 34, 8, 20, '#56646b'); break;
        case 'desk': legs(x - 2, y - 2, 28, PAL.dark, .8); b.box(-x, -y, 28, x, y, 29.6, PAL.wood); b.box(-13, -9, 35, 13, -8, 50, '#161616'); b.box(-1.5, -9.5, 29.6, 1.5, -8, 36, '#55585a'); b.box(-8, 2, 29.6, 8, 7, 30.2, '#d9dad8'); break;
        case 'ochair': b.cyl(0, 0, 2, 3.4, 11, 11, PAL.dark); b.cyl(0, 0, 3, 17, 1.2, 1.2, PAL.dark); b.box(-10, -10, 17, 10, 10, 20, '#3b3d3d', 1); b.box(-9, -11, 22, 9, -9, 40, '#3b3d3d', .6); break;
        case 'shelf': { b.box(-x, -y, 0, x, -y + .6, 78, PAL.woodL); for (const z of [0, 15, 30, 45, 60, 77]) b.box(-x, -y, z, x, y, z + 1, PAL.woodL); for (const u of [-x, 0, x - 1]) b.box(u, -y, 0, u + 1, y, 78, PAL.woodL); const r = rnd(77), k = ['#8b3f33', '#46606a', '#d8d1c0', '#3d3c3a', '#a88a4e', '#6f7a66']; for (const z of [16, 31, 46, 61]) { let u = -x + 2; while (u < x - 6) { const t = 1 + r() * 1.6; if (r() > .14) b.box(u, -y + 1, z, u + t, y - 3, z + 8 + r() * 4, k[Math.floor(r() * 6)]); u += t + .1; } } break; }
        case 'bed': { b.box(-x, -y, 5, x, y, 12, PAL.woodL); b.box(-x - 1, -y - 2, 0, x + 1, -y, 40, PAL.woodL, .5); b.box(-x + 1, -y + 1, 12, x - 1, y - 1, 21, PAL.linen, 1.6); b.box(-x + .2, -y + 25, 13, x - .2, y, 22.4, ({ pbed: '#7d8a86', b2: '#6f8290', b3: '#b08d6c', guest: '#8a7f96' }[f.room] || '#7d8a86'), 1.8); b.box(-x + .4, -y + 25, 21, x - .4, -y + 33, 23, PAL.linen, .8); for (const s of [-1, 1]) b.box(s < 0 ? -x + 4 : 2, -y + 3, 21, s < 0 ? -2 : x - 4, -y + 18, 26, '#fbf9f4', 2); break; }
        case 'night': b.box(-x, -y, 4, x, y, 22, PAL.wood); b.cyl(0, 0, 22, 23, 3, 3, PAL.dark); b.cyl(0, 0, 23, 31, .6, .6, PAL.dark); b.cyl(0, 0, 31, 40, 6, 6, '#fff6e0', .72); break;
        case 'rounds': b.cyl(0, 0, 0, 20, 1, 1, PAL.dark); b.cyl(0, 0, 20, 21.2, x, x, PAL.woodL); break;
        case 'car': { const k = f.w > 72 ? '#a4a8a9' : '#54626a'; b.box(-x, -y, 9, x, y, 32, k, 4); b.box(-x + 6, -y + 46, 30, x - 6, y - 26, 52, '#2c3234', 9); b.box(-x + 14, -y + 56, 51.4, x - 14, y - 36, 53, k, .8); for (const s of [-1, 1]) for (const v of [-y + 32, y - 34]) { const c = b.at(f.x, f.y, f.r).tr(s * (x - 4), v); b.at(c[0], c[1], (f.r + 1) & 3); b.cyl(0, 13, -4.5, 4.5, 13, 13, '#1c1c1c', 1, 'y'); b.cyl(0, 13, -4.8, 4.8, 8, 8, '#b9bcbc', 1, 'y'); } break; }
      }
    });
    mesh(b, this.mat.body, { to: this.furG });
  }

  /* Hip roof on the eave outline from S2.1. Height follows the distance to the nearest eave at the roof pitch, which gives the hips, ridges and valleys drawn on A3.1. Eaves snap to a 6 in grid here. */
  buildRoof(M, mesh) {
    this.roof = new T.Group(); this.g.add(this.roof); const s = 6, x0 = Math.round(Math.min(...M.roof.map(r => r[0])) / s) * s - s, y0 = Math.round(Math.min(...M.roof.map(r => r[1])) / s) * s - s, nx = Math.round((Math.max(...M.roof.map(r => r[2])) - x0) / s) + 1, ny = Math.round((Math.max(...M.roof.map(r => r[3])) - y0) / s) + 1, on = new Uint8Array(nx * ny), S = M.roof.map(r => r.map((v, i) => Math.round((v - (i % 2 ? y0 : x0)) / s) * s + (i % 2 ? y0 : x0)));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) on[j * nx + i] = H.inRoof(S, x0 + (i + .5) * s, y0 + (j + .5) * s) ? 1 : 0;
    const vx = nx + 1, D = new Int16Array(vx * (ny + 1)).fill(9999), c = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && on[j * nx + i]; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) if (!(c(i, j) && c(i - 1, j) && c(i, j - 1) && c(i - 1, j - 1))) { const X = x0 + i * s, Y = y0 + j * s, K = M.court; D[j * vx + i] = K && X > K[0] - 4 && X < K[2] + 4 && Y > K[1] - 4 && Y < K[3] ? 3 : 0; }
    const rel = (i, j, l) => { for (const [a, b] of l) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u <= nx && v <= ny) D[j * vx + i] = Math.min(D[j * vx + i], D[v * vx + u] + 1); } }; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) rel(i, j, [[-1, 0], [0, -1], [-1, -1], [1, -1]]); for (let j = ny; j >= 0; j--) for (let i = nx; i >= 0; i--) rel(i, j, [[1, 0], [0, 1], [1, 1], [-1, 1]]);
    const sl = M.P.slope / 12, plate = M.plate, top = plate - 1 - 29.3 * sl, h = (i, j) => top + 7 + D[j * vx + i] * s * sl, b = new B(), P = (i, j) => [x0 + i * s, y0 + j * s, h(i, j)], W = [1, 1, 1];
    const tri = (p, q, r) => { const e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...n) * (n[2] < 0 ? -1 : 1); n = n.map(v => v / l); const ax = Math.abs(n[0]) > Math.abs(n[1]), uv = v => ax ? [v[1] / 96, v[0] / 96] : [v[0] / 96, v[1] / 96]; b.quad(p, q, r, r, n, W, [uv(p), uv(q), uv(r), uv(r)]); };
    const inP = (x, y) => M.site.some(q => q.k === 'porch' && x > q.x0 && x < q.x1 + 4 && y > q.y0 && y < q.y1), solid = (x, y) => M.roomAt(x, y) || M.walls.some(w => x > w.x0 && x < w.x1 && y > w.y0 && y < w.y1); const fa = new B(), fc = col('#c4b495'); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (!on[j * nx + i]) continue; const a = P(i, j), q = P(i + 1, j), r = P(i + 1, j + 1), d = P(i, j + 1); if (Math.abs(q[2] - d[2]) < .001) { tri(a, q, r); tri(a, r, d); } else { tri(a, q, d); tri(q, r, d); }
      const mx = a[0] + s / 2, my = a[1] + s / 2; if (!solid(mx, my)) { const z = inP(mx, my) ? M.ceil - .3 : top; fa.quad([a[0], a[1], z], [q[0], q[1], z], [r[0], r[1], z], [d[0], d[1], z], [0, 0, -1], fc); } if (!c(i - 1, j)) fa.quad([a[0], a[1], a[2] - 7], [d[0], d[1], d[2] - 7], d, a, [-1, 0, 0], fc); if (!c(i + 1, j)) fa.quad([q[0], q[1], q[2] - 7], [r[0], r[1], r[2] - 7], r, q, [1, 0, 0], fc); if (!c(i, j - 1)) fa.quad([a[0], a[1], a[2] - 7], [q[0], q[1], q[2] - 7], q, a, [0, -1, 0], fc); if (!c(i, j + 1)) fa.quad([d[0], d[1], d[2] - 7], [r[0], r[1], r[2] - 7], r, d, [0, 1, 0], fc); }
    this.roofZ = (x, y) => { const i = (x - x0) / s, j = (y - y0) / s, a = Math.floor(i), c2 = Math.floor(j), u = i - a, w = j - c2; return h(a, c2) * (1 - u) * (1 - w) + h(a + 1, c2) * u * (1 - w) + h(a, c2 + 1) * (1 - u) * w + h(a + 1, c2 + 1) * u * w; };
    /* skylights and tubes: a bright well in the ceiling, a dark-framed pane on the roof */
    const lt = new B(), wf = new B(), rf = new B(); M.fixtures.filter(f => f.k === 'sky' || f.tube).forEach(f => { const r = M.rooms.find(q => q.id === f.room), cx = (f.x0 + f.x1) / 2, cy = (f.y0 + f.y1) / 2; if (f.tube) { const z = M.ceil; lt.cyl(cx, cy, z - .8, z - .4, 6, 6, '#ffffff'); const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b2 = (i + 1) / n * 6.2832; lt.quad([cx, cy, z - .9], [cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, z - .9], [cx + Math.cos(b2) * 6, cy + Math.sin(b2) * 6, z - .9], [cx, cy, z - .9], [0, 0, -1], [1, 1, 1]); } rf.cyl(cx, cy, this.roofZ(cx, cy) - 4, this.roofZ(cx, cy) + 5, 6.5, 6.5, '#d9e6ea', .8); return; }
      const z = (x, y) => M.ceilAt(r, x, y), Q = (g, f2, d, c3) => g.quad([f.x0, f.y0, f2(f.x0, f.y0) + d], [f.x1, f.y0, f2(f.x1, f.y0) + d], [f.x1, f.y1, f2(f.x1, f.y1) + d], [f.x0, f.y1, f2(f.x0, f.y1) + d], [0, 0, d < 0 ? -1 : 1], c3); Q(lt, z, -.6, [1, 1, 1]);
      for (const [a, c3, d, e] of [[f.x0 - 2, f.y0 - 2, f.x1 + 2, f.y0], [f.x0 - 2, f.y1, f.x1 + 2, f.y1 + 2], [f.x0 - 2, f.y0, f.x0, f.y1], [f.x1, f.y0, f.x1 + 2, f.y1]]) { wf.quad([a, c3, z(a, c3) - .8], [d, c3, z(d, c3) - .8], [d, e, z(d, e) - .8], [a, e, z(a, e) - .8], [0, 0, -1], col(PAL.trim)); const R = (x, y) => this.roofZ(x, y) + 4; rf.quad([a, c3, R(a, c3)], [d, c3, R(d, c3)], [d, e, R(d, e)], [a, e, R(a, e)], [0, 0, 1], col(PAL.dark)); } Q(rf, this.roofZ, 3.4, col('#bcd4de')); });
    this.mat.lamp = this.mat.lamp || new T.MeshBasicMaterial({ color: '#f7fcff', side: T.DoubleSide }); mesh(lt, this.mat.lamp, { to: this.ceil, nc: 1, nr: 1 }); mesh(wf, this.mat.ceil, { to: this.ceil, nc: 1 }); mesh(rf, this.mat.trim, { to: this.roof });
    const q = M.site.find(v => v.k === 'chimney'), ch = plate + 84; if (q) { fa.box(q.x0, q.y0, M.ceil, q.x1, q.y1, ch, PAL.brick); fa.box(q.x0 + 6, q.y0 + 18, ch, q.x1 - 6, q.y1 - 18, ch + 8, '#8f8674'); } mesh(b, this.mat.roof, { to: this.roof }); mesh(fa, this.mat.trim, { to: this.roof });
  }
  /* what the concept removes (red ghosts) and adds (blue skins), from the same rectangles as the demolition and construction plans */
  buildDiff(mesh) {
    this.diffG = new T.Group(); this.g.add(this.diffG); const d = this.diff; if (!d) return; const r = new B(), a = new B(), k = [1, 1, 1], top = this.M.ceil;
    d.demo.forEach(q => r.box(q[0] - .3, q[1] - .3, .4, q[2] + .3, q[3] + .3, top + .6, k)); d.add.forEach(q => a.box(q[0] - .25, q[1] - .25, .4, q[2] + .25, q[3] + .25, top + .5, k));
    this.mat.demo = this.mat.demo || new T.MeshStandardMaterial({ color: '#d4261c', transparent: true, opacity: .5, depthWrite: false, roughness: 1 }); this.mat.add = this.mat.add || new T.MeshStandardMaterial({ color: '#2a78bd', roughness: .9 }); if (r.p.length) mesh(r, this.mat.demo, { to: this.diffG, nc: 1, nr: 1 }); if (a.p.length) mesh(a, this.mat.add, { to: this.diffG });
  }
  buildDims(M) {
    this.dimG = new T.Group(); this.g.add(this.dimG); const p = [], z = -.46; this.dimTags = []; const v = (x, y) => p.push(x * F, z, y * F);
    M.dims.forEach(d => { const x = d.ax === 'x', q = d.atm; const seg = (a, b, c, e) => x ? (v(a, b), v(c, e)) : (v(b, a), v(e, c)); seg(d.ma, q, d.mb, q); for (const u of [d.ma, d.mb]) seg(u - 5, q + 5, u + 5, q - 5); const m = (d.ma + d.mb) / 2; this.dimTags.push({ t: d.show, p: new T.Vector3((x ? m : q) * F, z, (x ? q : m) * F) }); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); this.dimLine = new T.LineSegments(g, this.dimMat = this.dimMat || new T.LineBasicMaterial({ color: '#222' })); this.dimG.add(this.dimLine);
  }

  /* ---------- state from the interface ---------- */
  set(o) { const m = this.mode; Object.assign(this, o); if (o.mode && o.mode !== m) { this.tagsBuild(); this.keys = {}; if (document.pointerLockElement) document.exitPointerLock(); } this.apply(); this.dirty = 1; }
  apply() {
    if (!this.g) return; const L = this.L, w = this.mode === 'walk', a = L.alpha === undefined ? 1 : L.alpha, bg = w ? '#dfe9ee' : (this.bg || '#e3e3df');
    this.s.background = new T.Color(bg); this.s.fog = w ? new T.Fog(bg, 90, 420) : null; this.ground.visible = w; this.shadowPlane.visible = !w; this.shadowPlane.material.opacity = this.isDark ? .45 : .2; if (this.dimMat) this.dimMat.color.set(this.isDark ? '#d8d8d4' : '#222');
    for (const m of [this.mat.wall, this.mat.cap]) { m.transparent = a < 1; m.opacity = a; m.depthWrite = a >= 1; m.needsUpdate = true; } this.wallMesh.castShadow = a > .5;
    this.ceil.visible = !!L.ceil; this.capMesh.visible = !L.ceil || !w; this.fixG.visible = L.fixt !== false; this.furG.visible = !!L.furn; this.diffG.visible = !!L.diff; this.dimG.visible = !!L.dims && !w; this.hemi.intensity = w ? 2.95 : 1.85; this.hemi.groundColor.set(w ? '#efe8dc' : '#d8cfc0'); this.sun.intensity = w ? 1.7 : 2.3; this.roofOn = !!L.roof; if (this.roofOn) this.roof.visible = true;
    this.selG.clear(); const r = this.M.rooms.find(q => q.id === this.sel); if (r && !w) { const b = new B(); r.rects.forEach(q => this.flat(b, q, .35, 48, 48)); this.selG.add(new T.Mesh(b.geo(), this.mat.sel)); }
    this.el.dataset.dark = this.isDark ? 1 : ''; this.dirty = 1;
  }
  tagsBuild() {
    this.tags.textContent = ''; this.tg = []; if (!this.M) return; const add = (k, p, a, b, pr, id) => { const e = document.createElement('div'); e.className = 'tag ' + k; const s = document.createElement('b'); s.textContent = a; e.appendChild(s); if (b) { const i = document.createElement('span'); i.textContent = b; e.appendChild(i); } this.tags.appendChild(e); this.tg.push({ e, p, k, pr, id }); };
    this.M.rooms.filter(r => r.cat !== 'void').sort((a, b) => b.area - a.area).forEach(r => { const q = r.rects.slice().sort((u, v) => (v[2] - v[0]) * (v[3] - v[1]) - (u[2] - u[0]) * (u[3] - u[1]))[0]; add('room', new T.Vector3((q[0] + q[2]) / 24, .1, (q[1] + q[3]) / 24), r.n, `${H.fmt(r.w)} × ${H.fmt(r.d)}`, r.area, r.id); });
    this.dimTags.forEach(d => add('dim', d.p, d.t, '', 0)); this.ms.forEach(m => add('meas', m.a.clone().add(m.b).multiplyScalar(.5), H.fmt(m.a.distanceTo(m.b) * 12), '', 1e6)); this.dirty = 1; if (this.w) this.tagsPlace();
  }
  tagsPlace() {
    const c = this.mode === 'walk' ? this.wcam : this.cam, L = this.L, v = new T.Vector3(), used = []; (this.tg || []).forEach(t => {
      let on = t.k === 'meas' || (t.k === 'room' ? L.labels && !L.roof && this.mode !== 'walk' : L.dims && this.mode !== 'walk'); if (on) { v.copy(t.p).project(c); on = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05; } if (on) { const x = (v.x + 1) / 2 * this.w, y = (1 - v.y) / 2 * this.h, w = t.k === 'room' ? 96 : 48, h = t.k === 'room' ? 34 : 18; if (t.k !== 'meas' && t.id !== this.sel && used.some(u => Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < (u[3] + h) / 2)) on = false; else { used.push([x, y, w, h]); t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
      t.e.style.display = on ? '' : 'none'; t.e.classList.toggle('sel', t.id && t.id === this.sel); t.e.classList.toggle('nodim', !L.dims); });
  }

  /* ---------- camera ---------- */
  preset(k, now) { const g = this.goal, fit = this.R / Math.sin(Math.atan(Math.tan(this.cam.fov * Math.PI / 360) * Math.min(1 - (this.pad || 0) / (this.h || 700), this.cam.aspect || 1))) * .8; const V = { iso: [-.52, .84], top: [0, .001], n: [Math.PI, 1.24], s: [0, 1.24], g: [Math.PI - .42, .92], e: [Math.PI / 2, 1.24], w: [-Math.PI / 2, 1.24] }[k]; g.t.copy(this.c); if (k === 'iso') { g.t.x -= 2; g.t.z += 6; } g.th = V[0]; g.ph = V[1]; if (k === 'g') { g.t.x += 3; g.t.z -= 7; } g.r = fit * (k === 'top' ? .96 : k === 'iso' ? .84 : .82) * (this.cam.aspect < 1.1 ? 1.2 : 1); if (now) { Object.assign(this.orb, { th: g.th, ph: g.ph, r: g.r }); this.orb.t.copy(g.t); } this.dirty = 1; }
  zoom(f) { this.goal.r = Math.min(400, Math.max(8, this.goal.r * f)); this.dirty = 1; }
  focus(id) { const r = this.M.rooms.find(q => q.id === id); if (!r) return; const q = r.rects[0], x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; if (this.mode === 'walk') this.enter(r); else { this.goal.t.set(x * F, 1, y * F); this.goal.r = Math.max(26, Math.hypot(r.w, r.d) * F * 2.6); this.goal.ph = Math.min(this.goal.ph, .7); } this.dirty = 1; }
  /* stand in the corner with the longest view */
  enter(r) { let best = null; r.rects.forEach(q => [[.2, .2], [.8, .2], [.2, .8], [.8, .8], [.5, .5]].forEach(([u, v]) => { const x = q[0] + (q[2] - q[0]) * u, y = q[1] + (q[3] - q[1]) * v; if (this.hits(x, y)) return; const c = r.rects[0], dx = (c[0] + c[2]) / 2 - x, dy = (c[1] + c[3]) / 2 - y, d = Math.hypot(dx, dy) + (u === .5 ? 20 : 0) - (this.hits(x, y, 24) ? 45 : 0) - (this.M.furn.some(f => Math.hypot(f.x - x, f.y - y) < 40) ? 60 : 0); if (!best || d > best.d) best = { d, x, y, yaw: Math.atan2(-dx, -dy) }; })); if (best) { Object.assign(this.pos, { x: best.x, y: best.y, yaw: best.d < 24 ? this.pos.yaw : best.yaw, pitch: -.08 }); this.walkTo = null; this.dirty = 1; } }
  blockers() { const M = this.M; this.blk = M.solids.map(s => [s.x0, s.y0, s.x1, s.y1]); M.openings.forEach(o => { if (!/win|garage|fire/.test(o.k)) return; const w = M.walls.find(v => v.id === o.wall); this.blk.push(w.hz ? [o.a, w.y0, o.b, w.y1] : [w.x0, o.a, w.x1, o.b]); }); M.fixtures.forEach(f => { if (/base|tall|fridge|range|oven|washer|stack|island|lockers|dressi|tub|vanity|wc|heater/.test(f.k)) this.blk.push([f.x0, f.y0, f.x1, f.y1]); }); }
  hits(x, y, R) { R = R || 8; return this.blk.some(b => { const dx = x - Math.max(b[0], Math.min(x, b[2])), dy = y - Math.max(b[1], Math.min(y, b[3])); return dx * dx + dy * dy < R * R; }); }
  move(dx, dy) { const p = this.pos, n = Math.ceil(Math.hypot(dx, dy) / 3) || 1; for (let i = 0; i < n; i++) { const a = p.x + dx / n, b = p.y + dy / n, free = this.hits(p.x, p.y); if (free || !this.hits(a, b)) { p.x = a; p.y = b; } else if (!this.hits(a, p.y)) p.x = a; else if (!this.hits(p.x, b)) p.y = b; else return false; } return true; }

  step(dt) {
    if (!this.g) return; if (this.twin && this.lead && this.twin.g) { const w = this.twin; w.goal.th = this.goal.th; w.goal.ph = this.goal.ph; w.goal.r = this.goal.r; w.goal.t.copy(this.goal.t); if (this.mode === 'walk') Object.assign(w.pos, this.pos); if (w.wcam.fov !== this.wcam.fov) { w.wcam.fov = this.wcam.fov; w.wcam.updateProjectionMatrix(); } if (w.view !== (w.view = [this.goal.th, this.goal.ph, this.goal.r, this.goal.t.x, this.goal.t.z, this.pos.x, this.pos.y, this.pos.yaw, this.pos.pitch, this.wcam.fov].join())) w.dirty = 1; } let live = this.dirty;
    for (const l of this.leaves) { const t = this.isOpen(l.id) ? 1 : 0; if (Math.abs(l.k - t) > .002) { l.k += (t - l.k) * Math.min(1, dt * 7); if (Math.abs(l.k - t) < .004) l.k = t; this.pose(l); live = 1; } }
    const rt = this.roofOn ? 1 : 0; if (Math.abs(this.roofT - rt) > .001) { this.roofT += Math.sign(rt - this.roofT) * Math.min(Math.abs(rt - this.roofT), dt * 1.8); live = 1; } const e = 1 - Math.pow(1 - this.roofT, 3); this.roof.position.y = (1 - e) * 26; this.roof.visible = this.roofT > .001; this.mat.roof.transparent = this.roofT < 1; this.mat.roof.opacity = e;
    if (this.mode === 'walk') {
      const p = this.pos, k = this.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - this.joy[1], s = (k.d ? 1 : 0) - (k.a ? 1 : 0) + this.joy[0], tn = (k.arrowleft || k.q ? 1 : 0) - (k.arrowright || k.e ? 1 : 0); if (tn) { p.yaw += tn * dt * 1.9; live = 1; }
      if (f || s) { this.walkTo = null; const v = (k.shift ? 118 : 62) * dt, n = Math.max(1, Math.hypot(f, s)), S = Math.sin(p.yaw), Co = Math.cos(p.yaw); this.move((-S * f + Co * s) / n * v, (-Co * f - S * s) / n * v); live = 1; }
      if (this.walkTo) { const dx = this.walkTo[0] - p.x, dy = this.walkTo[1] - p.y, d = Math.hypot(dx, dy); if (d < 3) this.walkTo = null; else { const v = Math.min(d, 110 * dt); if (!this.move(dx / d * v, dy / d * v)) this.walkTo = null; } live = 1; }
      if (live) { this.wcam.position.set(p.x * F, 64 * F, p.y * F); this.wcam.rotation.set(p.pitch, p.yaw, 0, 'YXZ'); this.wcam.updateMatrixWorld(); this.cb.pose && this.cb.pose(p, this.M.roomAt(p.x, p.y)); }
    } else {
      const o = this.orb, g = this.goal, a = Math.min(1, dt * 9), d = Math.abs(g.th - o.th) + Math.abs(g.ph - o.ph) + Math.abs(g.r - o.r) * .02 + g.t.distanceTo(o.t) * .05; if (d > .0004) live = 1; if (live) { o.th += (g.th - o.th) * a; o.ph += (g.ph - o.ph) * a; o.r += (g.r - o.r) * a; o.t.lerp(g.t, a); const s = Math.sin(o.ph); this.cam.position.set(o.t.x + o.r * s * Math.sin(o.th), o.t.y + o.r * Math.cos(o.ph), o.t.z + o.r * s * Math.cos(o.th)); this.cam.lookAt(o.t); this.cam.updateMatrixWorld(); }
    }
    if (live) { this.dirty = 0; this.r.render(this.s, this.mode === 'walk' ? this.wcam : this.cam); this.tagsPlace(); }
  }

  /* ---------- input ---------- */
  bind() {
    const c = this.r.domElement, P = new Map(); this.off = []; const on = (t, e, f, o) => { t.addEventListener(e, f, o); this.off.push(() => t.removeEventListener(e, f, o)); }; let moved = 0, pinch = 0, mid = null, btn = 0;
    const look = (dx, dy) => { const p = this.pos; p.yaw += dx * .0042; p.pitch = Math.max(-1.35, Math.min(1.35, p.pitch + dy * .0042)); this.dirty = 1; };
    const pan = (dx, dy) => { const o = this.goal, k = o.r * Math.tan(this.cam.fov * Math.PI / 360) * 2 / this.h, S = Math.sin(o.th), Co = Math.cos(o.th); o.t.x += (-dx * Co - dy * S) * k; o.t.z += (dx * S - dy * Co) * k; this.dirty = 1; };
    const lead = () => { if (this.twin) { this.lead = 1; this.twin.lead = 0; } }; on(c, 'pointerenter', lead); on(c, 'pointerdown', e => { lead(); c.focus({ preventScroll: true }); try { c.setPointerCapture(e.pointerId); } catch (_) {} P.set(e.pointerId, [e.clientX, e.clientY]); moved = P.size > 1 ? 99 : 0; btn = e.button; if (P.size === 2) { const [a, b] = [...P.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } });
    on(c, 'pointermove', e => { if (document.pointerLockElement === c) { look(-e.movementX * .55, -e.movementY * .55); return; } const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (P.size === 2) { const [a, b] = [...P.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (this.mode === 'walk') return; this.zoom(pinch / (n || 1)); pan(m[0] - mid[0], m[1] - mid[1]); pinch = n; mid = m; return; }
      if (moved < 4) return; if (this.mode === 'walk') look(dx, dy); else if (btn || e.shiftKey || this.panMode) pan(dx, dy); else { this.goal.th -= dx * .0062; this.goal.ph = Math.max(.001, Math.min(1.52, this.goal.ph - dy * .0062)); this.dirty = 1; } });
    const up = e => { const had = P.delete(e.pointerId); if (had && moved < 5 && e.type === 'pointerup' && !btn) this.click(e); }; on(c, 'pointerup', up); on(c, 'pointercancel', up); on(c, 'contextmenu', e => e.preventDefault());
    on(c, 'wheel', e => { e.preventDefault(); if (this.mode === 'walk') { this.wcam.fov = Math.max(35, Math.min(85, this.wcam.fov + e.deltaY * .02)); this.wcam.updateProjectionMatrix(); this.dirty = 1; } else this.zoom(Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0014))); }, { passive: false });
    const typing = e => /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.type !== 'range' && e.target.type !== 'checkbox';
    on(root, 'keydown', e => { if (this.mode !== 'walk' || (this.twin && !this.lead) || typing(e) || e.metaKey || e.ctrlKey) return; const k = e.key.toLowerCase(); if (/^(w|a|s|d|q|e|arrow.*|shift)$/.test(k)) { this.keys[k] = 1; if (k[1]) e.target === c && e.preventDefault(); } }); on(root, 'keyup', e => { delete this.keys[e.key.toLowerCase()]; }); on(root, 'blur', () => { this.keys = {}; });
    on(document, 'pointerlockchange', () => this.cb.lock && this.cb.lock(document.pointerLockElement === c)); on(c, 'webglcontextrestored', () => { this.dirty = 1; });
  }
  lock() { const p = this.r.domElement.requestPointerLock && this.r.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => this.cb.lockFail && this.cb.lockFail()); }
  cast(e, list) { const b = this.r.domElement.getBoundingClientRect(), locked = document.pointerLockElement; this.ray.setFromCamera(locked ? new T.Vector2(0, 0) : new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.mode === 'walk' ? this.wcam : this.cam); return this.ray.intersectObjects(list, true); }
  click(e) {
    if (this.tool === 'measure') { const l = [this.floors, this.fixG, this.doors]; if (this.L.alpha === undefined || this.L.alpha > .3) l.push(this.wallMesh, this.capMesh); if (this.furG.visible) l.push(this.furG); if (this.ceil.visible) l.push(this.ceil); if (this.roof.visible) l.push(this.roof); const h = this.cast(e, l)[0]; if (h) this.mark(h.point); return; }
    if (this.mode === 'walk') { const h = this.cast(e, [this.doors, this.floors, this.wallMesh, this.fixG])[0]; if (!h) return; if (h.object.userData.door) { const d = h.object.userData.door; this.doorState[d] = !this.isOpen(d); this.dirty = 1; } else if (h.object.userData.room) this.walkTo = [h.point.x * 12, h.point.z * 12]; return; }
    const h = this.cast(e, [this.floors])[0]; this.cb.select && this.cb.select(h ? h.object.userData.room : null);
  }
  /* measuring: snaps to a wall corner within 5 in on plan */
  mark(p) { const x = p.x * 12, y = p.z * 12; let b = 5; this.M.corners.forEach(q => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < b) { b = d; p.x = q[0] * F; p.z = q[1] * F; } }); const g = new T.SphereGeometry(this.mode === 'walk' ? .06 : .28, 12, 10), m = new T.Mesh(g, this.mm = this.mm || new T.MeshBasicMaterial({ color: '#e0231c', depthTest: false })); m.position.copy(p); m.renderOrder = 9; this.mg.add(m); if (this.m0) { const l = new T.Line(new T.BufferGeometry().setFromPoints([this.m0, p]), this.ml = this.ml || new T.LineBasicMaterial({ color: '#e0231c', depthTest: false })); l.renderOrder = 9; this.mg.add(l); this.ms.push({ a: this.m0, b: p.clone() }); this.cb.measure && this.cb.measure(this.m0.distanceTo(p) * 12, (p.y - this.m0.y) * 12); this.m0 = null; this.tagsBuild(); } else this.m0 = p.clone(); this.dirty = 1; }
  clearMeasures() { this.ms = []; this.m0 = null; this.mg.clear(); this.tagsBuild(); }
  obj() { const out = ['# units: feet, Y up'], v = new T.Vector3(); let n = 0; const names = [[this.wallMesh, 'walls'], [this.capMesh, 'wall_tops'], [this.floors, 'floors'], [this.ceil, 'ceilings'], [this.doors, 'doors'], [this.fixG, 'built_ins'], [this.furG, 'furniture'], [this.roof, 'roof']]; this.g.updateMatrixWorld(true); names.forEach(([o, k]) => { out.push('o ' + k); const at = new Map(); o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position; const id = i => { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const s = `v ${+v.x.toFixed(3)} ${+v.y.toFixed(3)} ${+v.z.toFixed(3)}`; let q = at.get(s); if (!q) { at.set(s, q = ++n); out.push(s); } return q; }; for (let i = 0; i < p.count; i += 3) { const a = id(i), b = id(i + 1), c = id(i + 2); if (a !== b && b !== c && a !== c) out.push(`f ${a} ${b} ${c}`); } }); }); return out.join('\n'); }
}
root.House3D = House3D;
})(window);
