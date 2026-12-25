/* Draws the plan. h is any createElement: React's in the app, a string builder for the exported SVG file.
   Units are inches, so the drawing is 1:1 and any viewer can scale it. */
(function (root) {
'use strict';
const H = root.HOUSE || require('./model.js');
const { fmt } = H;
const SHORT = { pvan: 'Vanity', pbath: 'Bath', half: 'Powder', hbath: 'Bath', b2cl: 'Closet', b3cl: 'Closet', hcl: 'Closet', ecl1: 'Closet', ecl2: 'Coats', coat: 'Coats', lcl: 'W/D', dcl: 'Closet', pcl: 'Closet', pcl2: 'Closet', gcl: 'Closet', pbed: 'Primary', b2: 'Bed 2', b3: 'Bed 3', laundry: 'Laundry', pantry: 'Pantry', scull: 'Scullery', svc: 'Lobby', pvest: 'Lobby', guest: 'Guest', gbath: 'Bath', ghall: 'Entry', nook: 'Nook', powder: 'Powder', living: 'Living', family: 'Family', toilet: 'WC', gwc: 'WC' };
let n = 0; const key = () => 'k' + n++;

function plan(h, M, o) {
  n = 0; o = Object.assign({ dims: 1, labels: 1, fixt: 1, furn: 0, doors: 1, k: 1, sel: null, c: {} }, o);
  const c = Object.assign({ ink: '#111', wall: '#111', paper: '#fff', line: '#5c5c58', faint: '#a9a9a4', floor: '#f3f3f0', sel: '#ffe600', glass: '#fff', edit: '#b06a00', demo: '#c8201a', add: '#1f5f94', keep: '#9b9b96', look: '#0a6b62', sun: '#f2b705', struct: '#8a5200' }, o.c), k = o.k;
  const px = v => v / k; /* screen pixels to drawing inches */
  const L = (x1, y1, x2, y2, p) => h('line', Object.assign({ key: key(), x1, y1, x2, y2, stroke: c.ink, strokeWidth: .7 }, p));
  const Rc = (x0, y0, x1, y1, p) => h('rect', Object.assign({ key: key(), x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0), fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const Pa = (d, p) => h('path', Object.assign({ key: key(), d, fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const Ci = (cx, cy, r, p) => h('circle', Object.assign({ key: key(), cx, cy, r, fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const T = (x, y, s, size, p) => h('text', Object.assign({ key: key(), x, y, fontSize: size, fill: c.ink, textAnchor: 'middle', dominantBaseline: 'central' }, p), s);
  const g = (id, kids, p) => h('g', Object.assign({ key: id, id }, p), kids);
  const out = [];

  const D = o.diff, mode = D && D.mode, out0 = new Set(mode === 'demo' ? D.openOut : mode === 'build' ? D.openIn : []), fx0 = new Set(mode === 'demo' ? D.fixOut : mode === 'build' ? D.fixIn : []), hot = mode === 'demo' ? c.demo : c.add;
  const tint = (k2, fn) => { if (!k2) return fn(); const s = [c.ink, c.line, c.faint]; c.ink = c.line = c.faint = k2; const v = fn(); [c.ink, c.line, c.faint] = s; return v; };
  /* floors */
  out.push(g('floors', M.rooms.flatMap(r => r.rects.map(q => Rc(q[0], q[1], q[2], q[3], Object.assign({ stroke: 'none', fill: o.sel === r.id ? c.sel : c.floor, fillOpacity: o.floorA ?? 1, 'data-room': r.id }, o.onRoom ? { onClick: e => o.onRoom(r.id, e), onPointerEnter: () => o.onHover && o.onHover(r.id), style: { cursor: 'pointer' } } : null))))));

  if (o.lum) { let i = 0; const e = []; M.rooms.filter(r => !/garage|void/.test(r.cat)).forEach(r => r.rects.forEach(q => { const nx = Math.max(1, Math.round((q[2] - q[0]) / 12)), ny = Math.max(1, Math.round((q[3] - q[1]) / 12)), sx = (q[2] - q[0]) / nx, sy = (q[3] - q[1]) / ny; for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) { const v = +o.lum[i++]; if (v) e.push(Rc(q[0] + a * sx, q[1] + b * sy, q[0] + (a + 1) * sx + .3, q[1] + (b + 1) * sy + .3, { stroke: 'none', fill: c.sun, fillOpacity: (v / 9 * .92).toFixed(2) })); } })); out.push(g('daylight', e, { pointerEvents: 'none' })); }
  if (o.site !== 0) out.push(g('site', M.site.flatMap(site), { pointerEvents: 'none' }));
  if (o.furn) out.push(g('furniture', M.furn.map(f => h('g', { key: key(), transform: `translate(${f.x} ${f.y}) rotate(${f.r * 90})`, opacity: .75 }, furn(f))), { pointerEvents: 'none' }));
  if (o.fixt) out.push(g('fixtures', M.fixtures.flatMap(f => tint(fx0.has(f.id) ? hot : mode ? c.keep : null, () => fix(f))), { pointerEvents: 'none' }));
  out.push(g('openings', M.openings.flatMap(q => tint(out0.has(q.id) ? hot : mode ? c.keep : null, () => opening(q)))));
  out.push(g('walls', M.solids.map(s => Rc(s.x0, s.y0, s.x1, s.y1, { fill: mode ? c.keep : c.wall, stroke: mode ? c.keep : c.wall, strokeWidth: .3 })), { opacity: o.wallA ?? 1, pointerEvents: 'none' }));
  if (mode) { const L2 = mode === 'demo' ? D.demo : D.add; out.push(g(mode === 'demo' ? 'removed' : 'new', L2.map(q => Rc(q[0], q[1], q[2], q[3], { fill: hot, stroke: hot, strokeWidth: 1 })), { pointerEvents: 'none' })); }
  if (o.iso) out.push(g('sight', sight(o.iso), { pointerEvents: 'none' }));
  if (o.routes) out.push(g('routes', walks(o.routes), { pointerEvents: 'none' }));
  if (o.marks && M.marks.length) out.push(g('changes', M.marks.map(q => Rc(q[0], q[1], q[2], q[3], { fill: c.mark || '#c0392b', stroke: 'none', fillOpacity: .85 })), { pointerEvents: 'none' }));
  if (o.dims) out.push(g('dimensions', dims(), { pointerEvents: 'none' }));
  if (o.labels) out.push(g('labels', labels(), { pointerEvents: 'none' }));
  if (o.tags) out.push(g('structure', tagsOf(o.tags)));
  return out;

  /* what can be seen from one spot at eye level, and the longest line in it */
  function sight(q) {
    const s = o.labelSize || px(13), [x, y] = q.at, [u, v] = q.end, e = [Pa('M' + q.poly.map(a => a.join(' ')).join('L') + 'Z', { fill: c.look, fillOpacity: .2, stroke: c.look, strokeWidth: px(1) }), L(x, y, u, v, { stroke: c.look, strokeWidth: px(2.6) }), Ci(x, y, px(6), { fill: c.look, stroke: c.paper, strokeWidth: px(2) })];
    e.push(...pill(x + (u - x) * .56, y + (v - y) * .56, `${Math.round(q.len)} ft`, s, c.look)); return e;
  }
  function pill(x, y, t, s, k2) { const w2 = t.length * s * .56 + s * .9; return [Rc(x - w2 / 2, y - s * .8, x + w2 / 2, y + s * .8, { fill: k2, stroke: c.paper, strokeWidth: s * .1, rx: s * .35 }), T(x, y + s * .04, t, s, { fill: c.paper, fontWeight: 600, className: 'num' })]; }
  function walks(R) {
    const s = o.labelSize || px(13), e = [], t = []; R.forEach(q => { const d = 'M' + q.pts.map(a => a.join(' ')).join('L'); e.push(Pa(d, { stroke: c.paper, strokeWidth: px(6.5), strokeLinejoin: 'round', strokeLinecap: 'round', strokeOpacity: .85 })); });
    R.forEach(q => { const d = 'M' + q.pts.map(a => a.join(' ')).join('L'), z = q.pts[q.pts.length - 1], a = q.pts[0]; e.push(Pa(d, { stroke: q.c || c.look, strokeWidth: px(2.8), strokeLinejoin: 'round', strokeLinecap: 'round', strokeDasharray: q.dash ? `${px(7)} ${px(5)}` : null }), Ci(a[0], a[1], px(4.5), { fill: c.paper, stroke: q.c || c.look, strokeWidth: px(2) }), Ci(z[0], z[1], px(5), { fill: q.c || c.look, stroke: c.paper, strokeWidth: px(1.5) }));
      let L0 = 0; const seg = q.pts.slice(1).map((b, i) => { const l = Math.hypot(b[0] - q.pts[i][0], b[1] - q.pts[i][1]); L0 += l; return l; }); let w = L0 * (q.f || .5), i = 0; while (i < seg.length - 1 && w > seg[i]) w -= seg[i++]; const p = q.pts[i], n2 = q.pts[i + 1] || p, m = seg[i] ? Math.min(1, w / seg[i]) : 0; t.push(...pill(p[0] + (n2[0] - p[0]) * m, p[1] + (n2[1] - p[1]) * m, `${q.n} ${q.len} ft`, s, q.c || c.look)); });
    return e.concat(t);
  }
  function tagsOf(l) {
    const s = px(13.5), R = px(12); return l.flatMap(q => { const on = o.tagSel === q.t, z = q.r; return [...(z ? [Rc(z[0], z[1], z[2], z[3], { fill: c.struct, fillOpacity: (z[2] - z[0]) * (z[3] - z[1]) > 3e4 ? .08 : .2, stroke: c.struct, strokeWidth: px(1.6), strokeDasharray: `${px(5)} ${px(3)}`, rx: px(3), pointerEvents: 'none' })] : []), h('g', Object.assign({ key: key(), 'data-tag': q.t }, o.onTag ? { onClick: ev => { ev.stopPropagation(); o.onTag(q.t); }, style: { cursor: 'pointer' } } : null), [Ci(q.x, q.y, R, { fill: on ? c.sel : c.struct, stroke: c.paper, strokeWidth: px(2) }), T(q.x, q.y + s * .04, String(q.t), s, { fill: on ? '#111' : c.paper, fontWeight: 700, className: 'num' })])]; });
  }

  function site(q) {
    const { x0, y0, x1, y1 } = q, st = { stroke: c.line }, d = { stroke: c.faint, strokeDasharray: '7 5' };
    switch (q.k) {
      case 'porch': { const s = o.labelSize || px(13), nm = q.n.length * s * .56 > x1 - x0 ? 'Entry' : q.n; return [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeWidth: .6, fill: c.floor, fillOpacity: .5 }), ...(o.labels ? [T((x0 + x1) / 2, (y0 + y1) / 2, nm, s, { fill: c.line })] : [])]; }
      case 'terrace': { const e = [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeWidth: .7, fill: c.floor, fillOpacity: .45 })], g = { stroke: c.faint, strokeWidth: .35 }; for (let x = Math.ceil(x0 / 36) * 36; x < x1; x += 36) if (x > x0 + 1) e.push(L(x, y0, x, y1, g)); for (let y = Math.ceil(y0 / 36) * 36; y < y1; y += 36) if (y > y0 + 1) e.push(L(x0, y, x1, y, g)); const s = o.labelSize || px(13); if (o.labels && x1 - x0 > s * 5 && y1 - y0 > 80) e.push(T((x0 + x1) / 2, y0 + 30, q.n, s, { fill: c.line, stroke: c.paper, strokeWidth: s * .3, paintOrder: 'stroke' })); return e; }
      case 'court': { const e = [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeWidth: .6, fill: c.leaf || '#dfe6d3', fillOpacity: .7 })], s = o.labelSize || px(13); for (const [u, v, r] of [[.3, .3, 30], [.74, .74, 22], [.2, .86, 13]]) { const X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * v; e.push(Ci(X, Y, r, { stroke: c.line, strokeWidth: .7 })); for (let i = 0; i < 9; i++) { const a = i * .698; e.push(L(X + Math.cos(a) * r * .2, Y + Math.sin(a) * r * .2, X + Math.cos(a) * r * .9, Y + Math.sin(a) * r * .9, { stroke: c.line, strokeWidth: .4 })); } } if (o.labels) e.push(T((x0 + x1) / 2, (y0 + y1) / 2 + 8, q.n, s, { fill: c.ink, fontWeight: 600, stroke: c.paper, strokeWidth: s * .3, paintOrder: 'stroke' })); return e; }
      case 'gwall': return [Rc(x0, y0, x1, y1, { stroke: c.line, fill: c.faint })];
      case 'pergola': { const e = [Rc(x0, y0, x1, y1, d)]; for (let x = x0 + 24; x < x1; x += 24) e.push(L(x, y0, x, y1, { stroke: c.faint, strokeWidth: .5, strokeDasharray: '7 5' })); return e; }
      case 'beam': return [L(x0, y0, x1, y0, d), L(x0, y1, x1, y1, d)];
      case 'brick': { const e = [Rc(x0, y0, x1, y1, st)], v = y1 - y0 > x1 - x0; for (let t = 8; t < (v ? y1 - y0 : x1 - x0); t += 12) e.push(v ? L(x0, y0 + t, x1, y0 + t - 4, { stroke: c.faint, strokeWidth: .5 }) : L(x0 + t - 4, y1, x0 + t, y0, { stroke: c.faint, strokeWidth: .5 })); return e; }
      case 'ac': return [Rc(x0, y0, x1, y1, Object.assign({ rx: 2 }, st)), Ci((x0 + x1) / 2, (y0 + y1) / 2, 11, st)];
      case 'gas': return [Rc(x0 + 4, y0 + 8, x1 - 2, y1 - 6, Object.assign({ rx: 2 }, st))];
      case 'chimney': { const m = (y0 + y1) / 2; return [Rc(x0, y0, x1, y1, st), Pa(`M${x0 - 5.5} ${m - 18}L${x0 + 4} ${m - 13}V${m + 13}L${x0 - 5.5} ${m + 18}`, st), Ci(x0 + 13, m, 4, st)]; }
    }
    return [];
  }

  function opening(q) {
    const w = M.walls.find(v => v.id === q.wall), a = q.a, b = q.b, s0 = w.hz ? w.y0 : w.x0, s1 = w.hz ? w.y1 : w.x1, m = (s0 + s1) / 2, hz = w.hz, W = b - a;
    const l = (u1, v1, u2, v2, p) => hz ? L(u1, v1, u2, v2, p) : L(v1, u1, v2, u2, p), r = (u1, v1, u2, v2, p) => hz ? Rc(u1, v1, u2, v2, p) : Rc(v1, u1, v2, u2, p);
    const on = o.selOpen === q.id, e = [], sg = q.into === 's' || q.into === 'e' ? 1 : -1, face = sg > 0 ? s1 : s0;
    e.push(r(a, s0, b, s1, { stroke: 'none', fill: on ? c.sel : c.paper }));
    if (/win|side/.test(q.k)) { e.push(l(a, s0, b, s0), l(a, s1, b, s1), l(a, m, b, m, { strokeWidth: 1 })); H.lights(q).slice(0, -1).forEach(u => e.push(l(u, s0, u, s1))); }
    if (q.k === 'slide') { const N = q.np || 2, v = W / N; e.push(l(a, s0, b, s0, { stroke: c.faint }), l(a, s1, b, s1, { stroke: c.faint })); for (let i = 0; i < N; i++) { const mv = N === 2 ? i === 1 : i === 1 || i === 2; e.push(r(a + i * v - (mv && i ? 1.5 : 0), mv ? m - 1.4 : m, a + (i + 1) * v + (mv && i < N - 1 ? 1.5 : 0), mv ? m : m + 1.4, { fill: c.paper })); } }
    if (q.k === 'garage') { e.push(r(a, s0, b, s0 + 1.6, { fill: c.paper })); if (!o.noPark) e.push(l(a, s0 - 84, b, s0 - 84, { stroke: c.faint, strokeDasharray: '7 5' }), l(a, s0, a, s0 - 84, { stroke: c.faint, strokeDasharray: '7 5' }), l(b, s0, b, s0 - 84, { stroke: c.faint, strokeDasharray: '7 5' })); }
    if (q.k === 'cased') e.push(l(a, s0, b, s0, { strokeDasharray: '4 3', stroke: c.line }), l(a, s1, b, s1, { strokeDasharray: '4 3', stroke: c.line }));
    if (q.k === 'fire') e.push(l(a, s0, b, s0, { strokeDasharray: '3 2' }), l(a, s1, b, s1, { strokeDasharray: '3 2' }));
    if (q.k === 'pocket') e.push(l(a, s0, b, s0, { stroke: c.faint, strokeDasharray: '3 2' }), l(a, s1, b, s1, { stroke: c.faint, strokeDasharray: '3 2' }), r(a + W * .72, m - .9, b, m + .9, { fill: c.paper }));
    const leaf = (hp, dir, len) => { const tip = face + sg * len, end = hp + dir * len; e.push(l(hp, face, hp, tip, { strokeWidth: 1.5 }), hz ? Pa(`M${hp} ${tip}A${len} ${len} 0 0 ${(dir > 0) === (sg > 0) ? 0 : 1} ${end} ${face}`, { stroke: c.line, strokeWidth: .5 }) : Pa(`M${tip} ${hp}A${len} ${len} 0 0 ${(dir > 0) === (sg > 0) ? 1 : 0} ${face} ${end}`, { stroke: c.line, strokeWidth: .5 })); };
    if (q.k === 'door' && o.doors) q.hinge === 'a' ? leaf(a, 1, W) : leaf(b, -1, W);
    if (q.k === 'dbl' && o.doors) { leaf(a, 1, W / 2); leaf(b, -1, W / 2); }
    return [h('g', Object.assign({ key: 'o-' + q.id, 'data-open': q.id }, o.onOpen ? { onClick: ev => { ev.stopPropagation(); o.onOpen(q.id); }, style: { cursor: 'pointer' } } : null), e.concat(o.onOpen ? [r(a, s0 - 4, b, s1 + 4, { stroke: 'none', fill: '#000', fillOpacity: 0 })] : []))];
  }

  function fix(f) {
    const { x0, y0, x1, y1 } = f, w = x1 - x0, d = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, e = [], st = { stroke: c.line }, P = Object.assign({ fill: c.paper }, st), rot = { s: 0, w: 90, n: 180, e: 270 }[f.face || 's'];
    const loc = kids => h('g', { key: 'f-' + f.id, transform: `translate(${cx} ${cy}) rotate(${rot})` }, kids), lw = rot % 180 ? d : w, ld = rot % 180 ? w : d;
    switch (f.k) {
      case 'base': return [Rc(x0, y0, x1, y1, P)];
      case 'island': { const v = d > w, s = f.face, t = 12; return [Rc(x0, y0, x1, y1, Object.assign({}, P, { strokeWidth: 1.1, rx: 1 })), v ? L(s === 'e' ? x0 + t : x1 - t, y0, s === 'e' ? x0 + t : x1 - t, y1, { stroke: c.faint, strokeDasharray: '4 3' }) : L(x0, s === 's' ? y0 + t : y1 - t, x1, s === 's' ? y0 + t : y1 - t, { stroke: c.faint, strokeDasharray: '4 3' })]; }
      case 'range': return [Rc(x0, y0, x1, y1, P), loc([L(-lw / 2, ld / 2 - 2.5, lw / 2, ld / 2 - 2.5, st), ...Array.from({ length: lw > 40 ? 3 : 2 }, (_, i) => i).flatMap(i => [-5.5, 5.5].map(v => Ci(-lw / 2 + lw * (i + .5) / (lw > 40 ? 3 : 2), v - 2, 4, st)))])];
      case 'stack': return [Rc(x0, y0, x1, y1, P), Ci(cx, cy + 1, 8.5, st), T(cx, cy + 1, 'W/D', 6, { fill: c.line })];
      case 'lockers': { const N = Math.max(2, Math.round(lw / 19)); return [Rc(x0, y0, x1, y1, P), loc([...Array.from({ length: N - 1 }, (_, i) => L(-lw / 2 + lw * (i + 1) / N, -ld / 2, -lw / 2 + lw * (i + 1) / N, ld / 2, st)), L(-lw / 2, -ld / 2 + 4, lw / 2, -ld / 2 + 4, { stroke: c.faint, strokeDasharray: '4 3' })])]; }
      case 'sky': return [Rc(x0, y0, x1, y1, { stroke: c.sky || '#2f7fb5', strokeWidth: .9, strokeDasharray: '5 3' }), L(x0, y0, x1, y1, { stroke: c.sky || '#2f7fb5', strokeWidth: .5 }), L(x0, y1, x1, y0, { stroke: c.sky || '#2f7fb5', strokeWidth: .5 })];
      case 'sink1': return [loc([Rc(-lw / 2, -ld / 2, lw / 2, ld / 2, Object.assign({ rx: 2 }, P)), Ci(0, -ld / 2 + 4, 1.2, st)])];
      case 'dressi': return [Rc(x0, y0, x1, y1, Object.assign({ rx: 1 }, P))];
      case 'upper': case 'hood': return [Rc(x0, y0, x1, y1, { stroke: c.line, strokeDasharray: '5 3' })];
      case 'tall': return [Rc(x0, y0, x1, y1, P), L(x0, y0, x1, y1, st), L(x0, y1, x1, y0, st)];
      case 'hearth': return [Rc(x0, y0, x1, y1, Object.assign({}, P, { fill: c.floor }))];
      case 'over': return [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeDasharray: '4 3', rx: f.tube ? 7 : 0 }), ...(f.t && o.labels ? f.t.split(' ').filter(t => t.length * (o.labelSize || px(12)) * .55 < x1 - x0).map((t, i, a) => T(cx, cy + (i - (a.length - 1) / 2) * (o.labelSize || px(12)) * 1.1, t, (o.labelSize || px(12)) * .95, { fill: c.line })) : [])];
      case 'heater': return [Rc(x0, y0, x1, y1, st), Ci(cx, cy, Math.min(w, d) * .42, P)];
      case 'oven': return [Rc(x0, y0, x1, y1, P), T(cx, cy, 'OV', 7, { fill: c.line })];
      case 'cooktop': return [Rc(x0, y0, x1, y1, Object.assign({ rx: 1.5 }, P)), ...[-11, 0, 11].flatMap(v => [-4.6, 4.6].map(u => Ci(cx + u, cy + v, 3.3, st)))];
      case 'freetub': if (f.hz) return [Rc(x0, y0, x1, y1, Object.assign({ rx: d * .48 }, P)), Rc(x0 + 5, y0 + 3, x1 - 4, y1 - 3, Object.assign({ rx: d * .4 }, P)), Ci(x0 + 11, cy, 1.4, st)]; return [Rc(x0, y0, x1, y1, Object.assign({ rx: w * .48 }, P)), Rc(x0 + 3, y0 + 4, x1 - 3, y1 - 5, Object.assign({ rx: w * .4 }, P)), Ci(cx, y1 - 11, 1.4, st), L(x0, cy + 2, x0 + 9, cy + 2, Object.assign({ strokeWidth: 1.6 }, st))];
      case 'shower': return [Rc(x0, y0, x1, y1, P), L(x0, y0, x1, y1, { stroke: c.faint }), L(x0, y1, x1, y0, { stroke: c.faint }), Ci(cx, cy, 2.4, P)];
      case 'rod': return [loc([L(-lw / 2, ld / 2 - 5, lw / 2, ld / 2 - 5, { stroke: c.line, strokeDasharray: '4 3' })])];
      case 'shelves': return [loc([L(-lw / 2, ld / 2, lw / 2, ld / 2, { stroke: c.line, strokeDasharray: '4 3' })])];
      case 'bigtub': return [Rc(x0, y0, x1, y1, P), h('ellipse', Object.assign({ key: key(), cx: cx - 3, cy, rx: w * .42, ry: d * .425, strokeWidth: .7 }, P)), h('ellipse', Object.assign({ key: key(), cx: cx - 3, cy, rx: w * .32, ry: d * .32, strokeWidth: .7 }, P)), Ci(cx - 3, cy - d * .24, 1.6, st)];
      case 'tub': return [Rc(x0, y0, x1, y1, P), Rc(x0 + 4, y0 + 3, x1 - 4, y1 - 3, Object.assign({ rx: 9 }, P)), Ci(cx, y0 + 9, 1.4, st)];
      case 'wc': return [loc([Rc(-lw / 2, -ld / 2, lw / 2, -ld / 2 + 8, Object.assign({ rx: 1 }, P)), h('ellipse', Object.assign({ key: key(), cx: 0, cy: 3.5, rx: 7, ry: 10 }, P, { strokeWidth: .7 }))])];
      case 'vanity': return [Rc(x0, y0, x1, y1, P), loc(f.at.map(t => h('ellipse', Object.assign({ key: key(), cx: (t - .5) * lw * (rot === 270 ? -1 : 1), cy: .8, rx: 9.5, ry: Math.min(8, ld * .36), strokeWidth: .7 }, P))))];
      case 'sink2': return [loc([Rc(-lw / 2, -ld / 2, -.8, ld / 2, Object.assign({ rx: 2 }, P)), Rc(.8, -ld / 2, lw / 2, ld / 2, Object.assign({ rx: 2 }, P))])];
      case 'fridge': return [Rc(x0, y0, x1, y1, P), loc([L(-lw / 2, ld / 2 - 3, lw / 2, ld / 2 - 3, st)]), T(cx, cy, 'REF', 7, { fill: c.line })];
      case 'dish': return [Rc(x0, y0, x1, y1, { stroke: c.line, strokeDasharray: '3 2' }), T(cx, cy, f.t || 'DW', 7, { fill: c.line })];
      case 'washer': return [Rc(x0, y0, x1, y1, P), Ci(cx, cy + 1, 8.5, st)];
    }
    return e;
  }
  function furn(f) {
    const { w, d } = f, x = w / 2, y = d / 2, st = { stroke: c.faint, fill: c.paper }, r = (a, b, e, q, p) => Rc(a, b, e, q, Object.assign({}, st, p));
    switch (f.k) {
      case 'rug': case 'runner': return [r(-x, -y, x, y, { fill: 'none', strokeDasharray: '2 2' })];
      case 'sofa': case 'chair': { const N = f.k === 'sofa' ? Math.round(w / 30) : 1, a = [r(-x, -y, x, y, { rx: 3 }), r(-x, -y, x, -y + 9, { rx: 2 }), r(-x, -y, -x + 7, y, { rx: 2 }), r(x - 7, -y, x, y, { rx: 2 })]; for (let i = 0; i < N; i++) a.push(r(-x + 7 + i * (w - 14) / N, -y + 9, -x + 7 + (i + 1) * (w - 14) / N, y - 1, { rx: 2 })); return a; }
      case 'bed': return [r(-x, -y, x, y, { rx: 2 }), r(-x, -y + 26, x, y, { rx: 2 }), r(-x + 5, -y + 6, -3, -y + 21, { rx: 3 }), r(3, -y + 6, x - 5, -y + 21, { rx: 3 })];
      case 'dining': { const a = [], N = Math.floor(d / 26), S = d / N; for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const v = (i - (N - 1) / 2) * S; a.push(r(s * (x + 3) - 8, v - 8, s * (x + 3) + 8, v + 8, { rx: 2 })); } a.push(r(-x, -y, x, y, { rx: 2 })); return a; }
      case 'round': return [...[0, 1, 2, 3].map(i => Ci([0, 26, 0, -26][i], [-26, 0, 26, 0][i], 8, st)), Ci(0, 0, x, st)];
      case 'stool': case 'rounds': return [Ci(0, 0, x, st)];
      case 'car': return [r(-x, -y, x, y, { rx: 16, strokeDasharray: '5 3' }), r(-x + 8, -y + 48, x - 8, y - 34, { rx: 8, strokeDasharray: '5 3' })];
      default: return [r(-x, -y, x, y, { rx: 1 })];
    }
  }
  function dims() {
    const e = [], s = o.dimSize || Math.max(px(12), 7), z = s * .42; let last = null;
    M.dims.concat(roomDims()).forEach(d => {
      const x = d.ax === 'x', out = d.room ? 0 : d.at === -102 ? -Math.max(0, s * 1.35 - 22) : d.at === -62 ? -Math.max(0, s * 1.35 - 24) : d.at === 941 ? Math.max(0, s * 1.35 - 24) : 0, off = d.atm + out, a = d.ma, b = d.mb, col = d.moved ? c.edit : c.ink, p = { stroke: col, strokeWidth: px(.8) }, t = d.show, tw = t.length * s * .5 + s * .5, W = b - a;
      const Q = (u1, v1, u2, v2) => x ? L(u1, v1, u2, v2, p) : L(v1, u1, v2, u2, p), m = (a + b) / 2, tight = tw > W; if (tw > W * 2 && !d.moved) return;
      if (tight) e.push(Q(a, off, b, off)); else e.push(Q(a, off, m - tw / 2, off), Q(m + tw / 2, off, b, off));
      e.push(Q(a - z * .7, off + z * .7, a + z * .7, off - z * .7), Q(b - z * .7, off + z * .7, b + z * .7, off - z * .7));
      const flip = tight && last && last.off === off && m - last.m < tw && !last.flip; if (tight) last = { off, m, flip }; const v = tight ? off + (flip ? 1 : -1) * s * .95 : off, halo = { stroke: d.room ? c.sel : c.paper, strokeWidth: s * .3, paintOrder: 'stroke', strokeLinejoin: 'round' }; e.push(x ? T(m, v, t, s, Object.assign({ fill: d.room ? '#111' : col, className: 'num' }, halo)) : T(v, m, t, s, Object.assign({ fill: d.room ? '#111' : col, className: 'num', transform: `rotate(-90 ${v} ${m})` }, halo)));
    });
    return e;
  }
  /* finished width and depth of the selected room, drawn inside it */
  function roomDims() {
    const r = M.rooms.find(q => q.id === o.sel); if (!r || o.selOpen) return []; const [x0, x1] = r.bx, [y0, y1] = r.by, gx = H.GYP;
    return [{ room: 1, ax: 'x', ma: x0 + (r.g[0] ? gx : 0), mb: x1 - (r.g[0] > 1 ? gx : 0), atm: y1 - Math.min(14, (y1 - y0) * .14), show: fmt(r.w) }, { room: 1, ax: 'y', ma: y0 + (r.g[1] ? gx : 0), mb: y1 - (r.g[1] > 1 ? gx : 0), atm: x0 + Math.min(14, (x1 - x0) * .14), show: fmt(r.d) }];
  }
  /* Each label goes to the clearest spot in its room: away from built-ins, furniture and door swings, as near the middle as it can. */
  function labels() {
    const e = [], s = o.labelSize || px(13), busy = [...(o.fixt ? M.fixtures.filter(f => !/over|upper|hood/.test(f.k)).map(f => [f.x0, f.y0, f.x1, f.y1]) : []), ...(o.furn ? M.furn.filter(f => !/rug|runner/.test(f.k)).map(f => { const a = f.r % 2 ? f.d : f.w, b = f.r % 2 ? f.w : f.d, g = f.k === 'dining' ? 10 : 0; return [f.x - a / 2 - g, f.y - b / 2 - g, f.x + a / 2 + g, f.y + b / 2 + g]; }) : []), ...(o.doors ? swings(M).map(q => q.box) : []), ...(o.tags || []).map(q => [q.x - px(15), q.y - px(15), q.x + px(15), q.y + px(15)])], wide = t => [...t].reduce((a, q) => a + (/[WM]/.test(q) ? .95 : /[A-Z0-9]/.test(q) ? .68 : /[iljtfr .,]/.test(q) ? .34 : .58), .1);
    M.rooms.forEach(r => {
      if (r.cat === 'void' && o.sel !== r.id) return; const small = r.cat === 'closet' || r.area < 45, f = small ? s * .88 : s, dt = `${fmt(r.w)} × ${fmt(r.d)}`; let best = null;
      const names = [r.n].concat(SHORT[r.id] && SHORT[r.id] !== r.n ? [SHORT[r.id]] : []);
      r.rects.forEach(q => { const W = q[2] - q[0], D2 = q[3] - q[1]; names.forEach((nm, ni) => [1, 0].forEach(two => { if (two && r.area < 26) return; for (const rot of [0, 1]) { const tw = Math.max(wide(nm) * f, two ? dt.length * f * .47 : 0), th = f * (two ? 2.3 : 1.15), w = rot ? th : tw, h2 = rot ? tw : th; if (w > W - 2 || h2 > D2 - 2) continue;
        for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const x = q[0] + w / 2 + 1 + (W - w - 2) * i / 8, y = q[1] + h2 / 2 + 1 + (D2 - h2 - 2) * j / 8, b = [x - w / 2, y - h2 / 2, x + w / 2, y + h2 / 2]; let hit = 0; busy.forEach(z => { const u = Math.min(b[2], z[2]) - Math.max(b[0], z[0]), v = Math.min(b[3], z[3]) - Math.max(b[1], z[1]); if (u > 0 && v > 0) hit += u * v; });
          const c1 = hit / (w * h2) * 9 + Math.hypot(x - (q[0] + q[2]) / 2, y - (q[1] + q[3]) / 2) / Math.hypot(W, D2) * 1.2 + ni * .7 + rot * 1.1 + (two ? 0 : 1.6) - (W * D2) / (r.area * 144) * .8; if (!best || c1 < best.c) best = { c: c1, x, y, rot, nm, two }; } } })); });
      if (!best) return; const { x, y, rot, nm, two } = best, tr = rot ? { transform: `rotate(-90 ${x} ${y})` } : null, on = o.sel === r.id, halo = { stroke: on ? c.sel : c.floor, strokeWidth: f * .3, paintOrder: 'stroke', strokeLinejoin: 'round' };
      e.push(T(x, y - (two ? f * .56 : 0), nm, f, Object.assign({ fontWeight: 600, fill: on ? '#111' : c.ink }, halo, tr))); if (two) e.push(T(x, y + f * .56, dt, f * .92, Object.assign({ fill: on ? '#111' : c.line, className: 'num' }, halo, tr)));
    });
    return e;
  }
}
/* Door swings as quarter circles on plan: pivot, closed and open directions, radius */
function swings(M) {
  const out = []; M.openings.forEach(q => { if (!/^(door|dbl)$/.test(q.k)) return; const w = M.walls.find(v => v.id === q.wall), sg = q.into === 's' || q.into === 'e' ? 1 : -1, face = w.hz ? (sg > 0 ? w.y1 : w.y0) : (sg > 0 ? w.x1 : w.x0), W = q.b - q.a; (q.k === 'dbl' ? [[q.a, 1, W / 2], [q.b, -1, W / 2]] : [q.hinge === 'a' ? [q.a, 1, W] : [q.b, -1, W]]).forEach(([p, d, r]) => { const u0 = Math.min(p, p + d * r), u1 = Math.max(p, p + d * r), v0 = Math.min(face, face + sg * r), v1 = Math.max(face, face + sg * r); out.push({ id: q.id, n: q.n, r, piv: w.hz ? [p, face] : [face, p], box: w.hz ? [u0, v0, u1, v1] : [v0, u0, v1, u1] }); }); });
  return out;
}

/* string createElement, for the standalone file */
const kebab = { strokeWidth: 'stroke-width', strokeDasharray: 'stroke-dasharray', fontSize: 'font-size', textAnchor: 'text-anchor', dominantBaseline: 'dominant-baseline', fillOpacity: 'fill-opacity', fontWeight: 'font-weight', paintOrder: 'paint-order', strokeLinejoin: 'stroke-linejoin', pointerEvents: 'pointer-events', className: 'class' };
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
const str = (t, p, ...kids) => { const a = Object.entries(p || {}).filter(([k, v]) => k !== 'key' && v !== null && v !== undefined && typeof v !== 'function' && k !== 'style').map(([k, v]) => ` ${kebab[k] || k}="${esc(typeof v === 'number' ? +v.toFixed(3) : v)}"`).join(''); const b = kids.flat(9).filter(q => q !== null && q !== undefined && q !== false); return b.length ? `<${t}${a}>${b.map(q => typeof q === 'string' && q[0] !== '<' ? esc(q) : q).join('')}</${t}>` : `<${t}${a}/>`; };

/* Sheet at 1/8 in = 1 ft (1:96): width and height are given in real inches, so it prints to scale. */
/* Drawing sheet at 1/8 in = 1 ft, with a title and a key to the colours in use */
function sheet(M, o) {
  o = o || {}; const B = M.bounds, m = 84, x = B.x0 - m, y = B.y0 - 76, w = B.x1 - B.x0 + m * 2, hgt = B.y1 - B.y0 + 76 + 132, by = B.y1 + 92, tx = (X, Y, s, t, p) => str('text', Object.assign({ x: X, y: Y, 'font-size': s, fill: '#111' }, p), t);
  const bar = [0, 60, 120, 240].map((v, i, a) => i ? str('rect', { x: B.x0 + a[i - 1], y: by, width: v - a[i - 1], height: 5, fill: i % 2 ? '#111' : '#fff', stroke: '#111', 'stroke-width': .7 }) : '').join('') + [0, 5, 10, 20].map(v => tx(B.x0 + v * 12, by + 15, 9, v + "'", { 'text-anchor': 'middle' })).join('');
  const K = (o.legend || []).map((q, i) => str('rect', { x: B.x0 + 300 + i * 150, y: by + 10, width: 16, height: 7, fill: q[0] }) + tx(B.x0 + 321 + i * 150, by + 17, 9.5, q[1])).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w.toFixed(2)} ${hgt.toFixed(2)}" width="${(w / 96).toFixed(3)}in" height="${(hgt / 96).toFixed(3)}in" font-family="Hanken Grotesk, Helvetica, Arial, sans-serif"><title>${o.title || 'Floor plan'}</title><rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="#fff"/>${plan(str, M, Object.assign({ k: 1, labelSize: 9.5, dimSize: 9, noPark: 0 }, o)).join('')}${bar}${tx(B.x0 + 300, by + 3, 13, o.title || 'Floor plan', { 'font-weight': 700 })}${K}${tx(B.x0 + 300, by + 31, 8.5, 'Scale 1/8" = 1\'. Concept drawing, not for construction. Units are inches, face of stud.', { fill: '#5a5a56' })}</svg>`;
}
const API = { plan, sheet, str, swings }; root.PLAN = API; if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
