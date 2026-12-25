T={}
def rep(f,a,b):
    T.setdefault(f,open(f).read()); assert a in T[f],(f,a); T[f]=T[f].replace(a,b)
s='shell.js'; r='rooms.js'; f='furn.js'; k='kit.js'; m='main.js'
# hedge: leaf-toned body, finer and denser leaves, several tones
rep(s,"m('hedgecore', { c: '#5a6040', r: 1, spec: .05 });","m('hedgecore', { c: '#5d6340', c2: '#8a8a5f', r: 1, tex: 20, bump: 1, spec: .05 });")
rep(s,"c: '#858657', c2: '#a5a37a'","c: '#676b45', c2: '#93925f'"); rep(s,"c: '#9d9566', c2: '#b9ab7c'","c: '#9a9159', c2: '#bcab78'")
rep(s,"Math.min(170000, Math.round(A / 4.6))","Math.min(330000, Math.round(A / 2.1))"); rep(s,"l = K.rnd(1.6, 3), q","l = K.rnd(1.1, 2.4), q")
rep(s,"S.add({ p, n, t, i }, 'hedge'); };","for (let c = 0; c < 6; c++) S.add({ p, n, t, i: i.filter((_, k) => Math.floor(k / 6) % 6 === c) }, 'hedge'); };")
rep('pt.metal',"  case 14: { /* reeded","  case 20: { /* clipped foliage in depth */ float3 q = P * .9f; float2 w = wor(q); float d = vn(P * .16f) * .3f + vn(P * .5f) * .25f; float e = clamp(1.15f - w.x * 1.25f, 0.f, 1.f); o.c = mix(A, B, clamp(.35f + d + .5f * h1(int3(floor(q))) - .2f, 0.f, 1.f)) * (.22f + .85f * e); o.h = e * .8f; break; }\n  case 14: { /* reeded")
# drapery: finer, softer folds in a lighter translucent linen
rep(s,"linen('drapecloth', '#e4dac9', '#cfc2ac', 8);","m('drapecloth', { c: '#f1ebe0', c2: '#e6ddcf', r: .95, tex: 8, S: 15, bump: .7, sheen: .2, tr: .3, spec: .15 });")
rep(k,"const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, wl = o.wl || 4.4, am = o.am || 1.9, nu = Math.ceil(L / wl * 18)","const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, wl = o.wl || 2.9, am = o.am || 1.75, nu = Math.ceil(L / wl * 22)")
rep(k,"o.T || .1, wl / 18 * 1.6","o.T || .05, wl / 22 * 2.6")
rep(k,"ph = s / wl * 2 * Math.PI + .35 * vno(s * .08, h * 1.3, sd) * fl * 2","ph = (s / wl + .16 * vno(s * .31, sd, 3)) * 2 * Math.PI + .9 * vno(s * .11, h * 1.3, sd) * fl")
rep(k,"A = am * (1 + .3 * vno(s * .12, h * 1.7, sd + 5) * fl)","A = am * (1 + .32 * vno(s * .4, h * .8, sd + 5) * (.4 + .6 * fl))")
# travertine: crisp vein-cut striation over the soft drift
rep('pt.metal',"float3 c = mix(A, B, clamp(.42f + b * 1.05f + b2 * .38f, 0.f, 1.f)); c *= 1 + cl * .1f;","float fs = vn(float3(uv.x * .03f, q.y * 3.1f, q.z + 2)), ft = vn(float3(uv.x * .06f, q.y * 7.3f, q.z + 6)); float ln = smoothstep(.34f, .6f, vn(float3(uv.x * .02f, q.y * 2.2f, q.z + 9))); float3 c = mix(A, B, clamp(.36f + b * .72f + b2 * .3f + fs * .3f + ft * .16f + ln * .3f, 0.f, 1.f)); c *= 1 + cl * .1f;")
rep(s,"c: '#dacebb', c2: '#b39c80'","c: '#dccfbb', c2: '#ae9a81'"); rep(s,"c: '#ded3c1', c2: '#b7a184'","c: '#dfd4c2', c2: '#b4a087'")
# round downlights
rep(f,"F.down = (S, x, y, top, e, ex) => { S.add([[lathe([[1.75, top - .03], [2.15, top - .08], [2.2, top - .01]], 32), 'ceiling']], null, { x, y });","F.down = (S, x, y, top, e, ex) => { S.add([[lathe([[1.5, top - .06], [1.62, top - .14], [2, top - .14], [2.1, top - .01]], 40), 'trim'], [lathe([[0, top - .02], [1.5, top - .02]], 32), 'baffle', 1]], null, { x, y });")
rep(f,"[0, 0, -1], glow.map(v => v * (e || 170)), ex || 9); };","[0, 0, -1], glow.map(v => v * (e || 170)), ex || 9, 1); };")
rep(s,"m('ground',","m('baffle', { c: '#6d655a', r: .6, spec: .3, e: [.35, .26, .17] }); m('ground',")
# plants press gently against walls instead of being cut
i=T[f].index("const cut = (m, n) =>"); j=T[f].index("cut(t.wood, 3); cut(t.leaf, 12);")
T[f]=T[f][:i]+"let B = R.rects.find(k => x >= k[0] && x <= k[2] && y >= k[1] && y <= k[3]).slice(); if (R.id === 'living') B = [588, 453.5, 768, y > 660 ? 694 : 682]; if (R.id === 'living' && y > 660) B[2] = 683; const mg = 7, q1 = (v, lo, hi) => v > hi - mg ? hi - 1 - (mg - 1) * Math.exp(-(v - hi + mg) / mg) : v < lo + mg ? lo + 1 + (mg - 1) * Math.exp(-(lo + mg - v) / mg) : v; for (const me of [t.wood, t.leaf]) for (let v = 0; v < me.p.length; v += 3) { me.p[v] = q1(me.p[v] + x, B[0], B[2]) - x; me.p[v + 1] = q1(me.p[v + 1] + y, B[1], B[3]) - y; me.p[v + 2] = q1(me.p[v + 2] + z, -50, 107) - z; } } } S.add(t.wood, 'twig'"+T[f][T[f].index("{ x, y, z });",j)-2:]
rep(m,"mm: 24, pull: .5, light: MOR }","mm: 24, pull: .3, light: MOR }"); rep(m,"at: [262, 150, 52]","at: [250, 150, 52]"); rep(m,"eye: [540, 340, 54], at: [548, 580, 54]","eye: [543, 322, 54], at: [548, 580, 54]")
rep('doll.js',"ev: .35, pitch: 1, mm: 50, N: 64, light: L, aspect: 1.5","ev: .6, pitch: 1, mm: 56, N: 64, light: L, aspect: 1.5"); rep('doll.js',"ev: .35","ev: .6")
rep('post.py',"k = 2.75","k = 2.9")
for a,b in T.items(): open(a,'w').write(b)
