/* Draws the plan. h is any createElement: React's in the app, a string builder for the exported SVG file.
   Units are inches, so the drawing is 1:1 and any viewer can scale it. */
(function (root) {
'use strict';
const H = root.HOUSE || require('./model.js');
const { fmt } = H;
const SHORT = { pvan: 'Vanity', pbath: 'Bath', half: 'Half bath', hbath: 'Bath', b2cl: 'Closet', b3cl: 'Closet', hcl: 'Closet', ecl1: 'Closet', ecl2: 'Closet', dcl: 'Closet', pcl: 'Closet', pbed: 'Bedroom', b2: 'Bed 2', b3: 'Bed 3' };
let n = 0; const key = () => 'k' + n++;

function plan(h, M, o) {
  n = 0; o = Object.assign({ dims: 1, labels: 1, fixt: 1, furn: 0, doors: 1, k: 1, sel: null, c: {} }, o);
  const c = Object.assign({ ink: '#111', wall: '#111', paper: '#fff', line: '#5c5c58', faint: '#a9a9a4', floor: '#f3f3f0', sel: '#ffe600', glass: '#fff', edit: '#b06a00' }, o.c), k = o.k;
  const px = v => v / k; /* screen pixels to drawing inches */
  const L = (x1, y1, x2, y2, p) => h('line', Object.assign({ key: key(), x1, y1, x2, y2, stroke: c.ink, strokeWidth: .7 }, p));
  const Rc = (x0, y0, x1, y1, p) => h('rect', Object.assign({ key: key(), x: Math.min(x0, x1), y: Math.min(y0, y1), width: Math.abs(x1 - x0), height: Math.abs(y1 - y0), fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const Pa = (d, p) => h('path', Object.assign({ key: key(), d, fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const Ci = (cx, cy, r, p) => h('circle', Object.assign({ key: key(), cx, cy, r, fill: 'none', stroke: c.ink, strokeWidth: .7 }, p));
  const T = (x, y, s, size, p) => h('text', Object.assign({ key: key(), x, y, fontSize: size, fill: c.ink, textAnchor: 'middle', dominantBaseline: 'central' }, p), s);
  const g = (id, kids, p) => h('g', Object.assign({ key: id, id }, p), kids);
  const out = [];

  /* floors */
  out.push(g('floors', M.rooms.flatMap(r => r.rects.map(q => Rc(q[0], q[1], q[2], q[3], Object.assign({ stroke: 'none', fill: o.sel === r.id ? c.sel : c.floor, fillOpacity: o.floorA ?? 1, 'data-room': r.id }, o.onRoom ? { onClick: e => o.onRoom(r.id, e), onPointerEnter: () => o.onHover && o.onHover(r.id), style: { cursor: 'pointer' } } : null))))));

  if (o.site !== 0) out.push(g('site', M.site.flatMap(site), { pointerEvents: 'none' }));
  if (o.furn) out.push(g('furniture', M.furn.map(f => h('g', { key: key(), transform: `translate(${f.x} ${f.y}) rotate(${f.r * 90})`, opacity: .75 }, furn(f))), { pointerEvents: 'none' }));
  if (o.fixt) out.push(g('fixtures', M.fixtures.flatMap(fix), { pointerEvents: 'none' }));
  out.push(g('openings', M.openings.flatMap(opening)));
  out.push(g('walls', M.solids.map(s => Rc(s.x0, s.y0, s.x1, s.y1, { fill: c.wall, stroke: c.wall, strokeWidth: .3 })), { opacity: o.wallA ?? 1, pointerEvents: 'none' }));
  if (o.marks && M.marks.length) out.push(g('changes', M.marks.map(q => Rc(q[0], q[1], q[2], q[3], { fill: c.mark || '#c0392b', stroke: 'none', fillOpacity: .85 })), { pointerEvents: 'none' }));
  if (o.dims) out.push(g('dimensions', dims(), { pointerEvents: 'none' }));
  if (o.labels) out.push(g('labels', labels(), { pointerEvents: 'none' }));
  return out;

  function site(q) {
    const { x0, y0, x1, y1 } = q, st = { stroke: c.line }, d = { stroke: c.faint, strokeDasharray: '7 5' };
    switch (q.k) {
      case 'porch': return [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeWidth: .6, fill: c.floor, fillOpacity: .5 }), ...(o.labels ? [T((x0 + x1) / 2, (y0 + y1) / 2, 'Porch', o.labelSize || px(13), { fill: c.line })] : [])];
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
      case 'upper': case 'hood': return [Rc(x0, y0, x1, y1, { stroke: c.line, strokeDasharray: '5 3' })];
      case 'tall': return [Rc(x0, y0, x1, y1, P), L(x0, y0, x1, y1, st), L(x0, y1, x1, y0, st)];
      case 'hearth': return [Rc(x0, y0, x1, y1, Object.assign({}, P, { fill: c.floor }))];
      case 'over': return [Rc(x0, y0, x1, y1, { stroke: c.faint, strokeDasharray: '4 3', rx: f.tube ? 7 : 0 }), ...(f.t && o.labels ? f.t.split(' ').filter(t => t.length * (o.labelSize || px(12)) * .55 < x1 - x0).map((t, i, a) => T(cx, cy + (i - (a.length - 1) / 2) * (o.labelSize || px(12)) * 1.1, t, (o.labelSize || px(12)) * .95, { fill: c.line })) : [])];
      case 'heater': return [Rc(x0, y0, x1, y1, st), Ci(cx, cy, Math.min(w, d) * .42, P)];
      case 'oven': return [Rc(x0, y0, x1, y1, P), T(cx, cy, 'OV', 7, { fill: c.line })];
      case 'cooktop': return [Rc(x0, y0, x1, y1, Object.assign({ rx: 1.5 }, P)), ...[-11, 0, 11].flatMap(v => [-4.6, 4.6].map(u => Ci(cx + u, cy + v, 3.3, st)))];
      case 'freetub': return [Rc(x0, y0, x1, y1, Object.assign({ rx: w * .48 }, P)), Rc(x0 + 3, y0 + 4, x1 - 3, y1 - 5, Object.assign({ rx: w * .4 }, P)), Ci(cx, y1 - 11, 1.4, st), L(x0, cy + 2, x0 + 9, cy + 2, Object.assign({ strokeWidth: 1.6 }, st))];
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
      case 'dining': { const a = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) a.push(r(s * (x + 3) - 8, (i - 1) * 26 - 8, s * (x + 3) + 8, (i - 1) * 26 + 8, { rx: 2 })); a.push(r(-x, -y, x, y, { rx: 2 })); return a; }
      case 'round': return [...[0, 1, 2, 3].map(i => Ci([0, 26, 0, -26][i], [-26, 0, 26, 0][i], 8, st)), Ci(0, 0, x, st)];
      case 'stool': case 'rounds': return [Ci(0, 0, x, st)];
      case 'car': return [r(-x, -y, x, y, { rx: 16, strokeDasharray: '5 3' }), r(-x + 8, -y + 48, x - 8, y - 34, { rx: 8, strokeDasharray: '5 3' })];
      default: return [r(-x, -y, x, y, { rx: 1 })];
    }
  }
  function dims() {
    const e = [], s = o.dimSize || Math.max(px(12), 7), z = s * .42; let last = null;
    M.dims.concat(roomDims()).forEach(d => {
      const x = d.ax === 'x', out = d.room ? 0 : d.at === -58 ? -Math.max(0, s * 2.1 - 24) : d.at === -62 ? -Math.max(0, s * 1.35 - 24) : d.at === 941 ? Math.max(0, s * 1.35 - 24) : 0, off = d.atm + out, a = d.ma, b = d.mb, col = d.moved ? c.edit : c.ink, p = { stroke: col, strokeWidth: px(.8) }, t = d.show, tw = t.length * s * .5 + s * .5, W = b - a;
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
  function labels() {
    const e = []; const s = o.labelSize || px(13);
    M.rooms.forEach(r => {
      if (r.cat === 'void' && o.sel !== r.id) return;
      const q = r.id === 'hall' && r.rects[1] || r.rects.slice().sort((u, v) => (v[2] - v[0]) * (v[3] - v[1]) - (u[2] - u[0]) * (u[3] - u[1]))[0], at = { kitchen: [r.bx[0] + 78, r.by[0] + (r.by[1] - r.by[0]) * .24], pvan: [r.bx[0] + 76, r.by[0] + 34], garage: [(q[0] + q[2]) / 2 - 40, q[1] + 90], pbath: [r.bx[0] + 60, r.by[1] - 24], pbed: [(q[0] + q[2]) / 2, q[1] + 36], hall: [r.rects[1] ? r.rects[1][0] + 50 : q[0], r.rects[1] ? (r.rects[1][1] + r.rects[1][3]) / 2 + 9 : q[1]], hbath: [r.bx[0] + 56, r.by[1] - 14], living: [(q[0] + q[2]) / 2 - 4, q[1] + 48], family: [(q[0] + q[2]) / 2, q[1] + 60], b2: [q[0] + 76, q[1] + 60], b3: [q[0] + 76, q[1] + 60] }[r.id];
      const cx = at ? at[0] : (q[0] + q[2]) / 2, cy = at ? at[1] : (q[1] + q[3]) / 2, w = q[2] - q[0], ht = q[3] - q[1], small = r.cat === 'closet' || r.area < 45, f = small ? s * .85 : s, nm = r.n.length * f * .56 > Math.max(w, ht > w * 1.3 ? ht : 0) * 1.02 && SHORT[r.id] || r.n, tw = nm.length * f * .56, tall = ht > w * 1.3 && tw > w;
      const room = tall ? ht : w; if (tw > room * 1.02 && !o.allLabels) return; if ((tall ? w : ht) < f * 1.1 && !o.allLabels) return;
      const dimt = r.id === 'laundry' && o.sel !== r.id ? '-'.repeat(99) : `${fmt(r.w)} × ${fmt(r.d)}`, two = (r.area > 60 || o.sel === r.id) && (tall ? w : ht) > f * 3 && dimt.length * f * .5 < room, rot = tall ? { transform: `rotate(-90 ${cx} ${cy})` } : null;
      const halo = { stroke: o.sel === r.id ? c.sel : c.floor, strokeWidth: f * .28, paintOrder: 'stroke', strokeLinejoin: 'round' };
      e.push(T(cx, cy - (two ? f * .62 : 0), nm, f, Object.assign({ fontWeight: 600, fill: o.sel === r.id ? '#111' : c.ink }, halo, rot))); if (two) e.push(T(cx, cy + f * .62, dimt, f * .92, Object.assign({ fill: o.sel === r.id ? '#111' : c.line, className: 'num' }, halo, rot)));
    });
    return e;
  }
}

/* string createElement, for the standalone file */
const kebab = { strokeWidth: 'stroke-width', strokeDasharray: 'stroke-dasharray', fontSize: 'font-size', textAnchor: 'text-anchor', dominantBaseline: 'dominant-baseline', fillOpacity: 'fill-opacity', fontWeight: 'font-weight', paintOrder: 'paint-order', strokeLinejoin: 'stroke-linejoin', pointerEvents: 'pointer-events', className: 'class' };
const esc = s => String(s).replace(/[&<>"]/g, q => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[q]));
const str = (t, p, ...kids) => { const a = Object.entries(p || {}).filter(([k, v]) => k !== 'key' && v !== null && v !== undefined && typeof v !== 'function' && k !== 'style').map(([k, v]) => ` ${kebab[k] || k}="${esc(typeof v === 'number' ? +v.toFixed(3) : v)}"`).join(''); const b = kids.flat(9).filter(q => q !== null && q !== undefined && q !== false); return b.length ? `<${t}${a}>${b.map(q => typeof q === 'string' && q[0] !== '<' ? esc(q) : q).join('')}</${t}>` : `<${t}${a}/>`; };

/* Sheet at 1/8 in = 1 ft (1:96): width and height are given in real inches, so it prints to scale. */
function sheet(M, o) {
  const B = M.bounds, m = 84, x = B.x0 - m, y = B.y0 - 76, w = B.x1 - B.x0 + m * 2, hgt = B.y1 - B.y0 + 76 + 122, by = B.y1 + 88;
  const bar = [0, 60, 120, 240].map((v, i, a) => i ? str('rect', { x: B.x0 + a[i - 1], y: by, width: v - a[i - 1], height: 5, fill: i % 2 ? '#111' : '#fff', stroke: '#111', 'stroke-width': .7 }) : '').join('') + [0, 5, 10, 20].map(v => str('text', { x: B.x0 + v * 12, y: by + 15, 'font-size': 9, 'text-anchor': 'middle', fill: '#111' }, v + "'")).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w.toFixed(2)} ${hgt.toFixed(2)}" width="${(w / 96).toFixed(3)}in" height="${(hgt / 96).toFixed(3)}in" font-family="Hanken Grotesk, Helvetica, Arial, sans-serif"><title>${M.scheme === 'remodel' ? 'Remodel' : 'Existing'} floor plan, 1/8 in = 1 ft</title><rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="#fff"/>${plan(str, M, Object.assign({ k: 1, labelSize: 9.5, dimSize: 9, allLabels: 0, noPark: 0 }, o)).join('')}${bar}<text x="${B.x0 + 300}" y="${by + 7}" font-size="10" fill="#111">Scale 1/8" = 1'. Units are inches, face of stud. Origin: garage west face, tub alcove north face.</text></svg>`;
}
const API = { plan, sheet, str }; root.PLAN = API; if (typeof module !== 'undefined') module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
