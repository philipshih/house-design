T={}
def rep(f,a,b,all=0):
    T.setdefault(f,open(f).read()); assert a in T[f],(f,a); T[f]=T[f].replace(a,b)
s='shell.js'; r='rooms.js'; f='furn.js'
rep(s,"oakq(75.3, 0, 774, 590); oakq(582, 590, 774, 700);","f.filter(r => !/pbath|pvan|toilet|hbath|half|laundry|garage|void|fpv|chase/.test(r.id)).forEach(r => r.rects.forEach(q => oakq(q[0] - 3, q[1] - 3, q[2] + 3, q[3] + 3)));")
rep(s,"  /* windows */","  { const c = M.site.find(q => q.k === 'chimney'), h = opt.ceil ? 190 : cut; S.box(c.x1 - 3, c.y0, -4, c.x1, c.y1, h, 'stucco', { r: 0 }); S.box(c.x0, c.y0, -4, c.x1, c.y0 + 3, h, 'stucco', { r: 0 }); S.box(c.x0, c.y1 - 3, -4, c.x1, c.y1, h, 'stucco', { r: 0 }); S.box(c.x0, c.y0, h - 2, c.x1, c.y1, h, opt.ceil ? 'stucco' : 'cut', { r: 0 }); }\n  /* windows */")
rep(s,"m('stucco', { c: '#ddd3c2'","m('stucco', { c: opt0.doll ? '#ddd3c2' : '#b9ad9a'"); rep(s,"function materials(S) {","function materials(S, opt0) {\n  opt0 = opt0 || {};"); rep(s,"materials(S);","materials(S, { doll: !opt.ceil });")
rep(s,"'#a3603c', '#6f745a'","'#8a6a54', '#74746239'.slice(0, 7)"); T[s]=T[s].replace("'#74746239'.slice(0, 7)","'#747462'")
rep(s,"c: '#85604a'","c: '#7d5b41'")
rep('pt.metal',"float3(.36f, .15f, .06f)","float3(.3f, .15f, .08f)"); rep('pt.metal',"float3(.42f, .17f, .065f)","float3(.36f, .18f, .09f)")
rep('kit.js',"p.push(q[0] - w[0] * f[0], q[1] - w[1] * f[0], f[1]); n.push(...nrm([w[0] * e[0], w[1] * e[0], e[1]])); t.push(L[j], f[1]);","p.push(q[0] - w[0] * f[0], q[1] - w[1] * f[0], f[1]); n.push(...nrm([w[0] * e[0], w[1] * e[0], e[1]])); o.vert ? t.push(f[1], L[j]) : t.push(L[j], f[1]);")
rep(f,"[[0, 0], [0, h - 5.6]]), 'walnutreed', 1]","[[0, 0], [0, h - 5.6]], { vert: 1 }), 'walnutreed', 1]")
# planting stays inside its own room
rep(f,"const t = leafy(o); S.add(t.wood, 'twig'","const t = leafy(o); if (F.rooms) { const R = F.rooms.find(q => q.rects.some(k => x >= k[0] && x <= k[2] && y >= k[1] && y <= k[3])); if (R) { const open = o.open2 || [], ok = (X, Y, Z) => Z < 107 && (R.rects.concat(open)).some(k => X >= k[0] + 1 && X <= k[2] - 1 && Y >= k[1] + 1 && Y <= k[3] - 1); const cut = (m, n) => { const i = []; for (let k = 0; k < m.i.length; k += n) { let good = true; for (let j = 0; j < n && good; j++) { const v = m.i[k + j] * 3; good = ok(m.p[v] + x, m.p[v + 1] + y, m.p[v + 2] + z); } if (good) for (let j = 0; j < n; j++) i.push(m.i[k + j]); } m.i = i; }; cut(t.wood, 3); cut(t.leaf, 12); } } S.add(t.wood, 'twig'")
rep(f,"F.disc = (S, x, y, top, o) => { o = o || {};","F.disc = (S, x, y, top, o) => { o = o || {}; if (F.nodisc) return;")
rep(r,"const doll = o.doll; F.lights(S);","const doll = o.doll; F.lights(S); F.rooms = M.rooms; F.nodisc = doll;")
rep(r,"  put(F.car(72, 176, 'paint1'), 244, 768, 0); put(F.car(68, 164, 'paint2'), 72, 768, 0);","  ")
rep(r,"art(400, 392.8, 40, 0, 34, 42, 'art1', { mt: 3 });","art(400, 392.8, 40, 0, 34, 42, 'art1', { mt: 3 }); art(474, 439.9, 38, 2, 34, 46, 'art2', { mt: 3 });")
m='main.js'
rep(m,"c('bath2', { eye: [180, 116, 52], at: [112, 24, 52], mm: 28,","c('bath2', { eye: [121, 117, 48], at: [119, 10, 48], mm: 25,")
rep(m,"c('bedroom2', { eye: [432, 300, 52], at: [262, 130, 52]","c('bedroom2', { eye: [302, 318, 52], at: [262, 150, 52]")
rep(m,"at: [396, 545, 52], mm: 24, light: MOR }","at: [396, 545, 52], mm: 24, pull: .5, light: MOR }")
d='doll.js'
rep(d,"eye: [980, 1560, 1330], at: [392, 452, 20], pitch: 1, mm: 50","eye: [930, 1330, 1640], at: [388, 446, 20], ev: .35, pitch: 1, mm: 50")
rep(d,"at: [391, 452, 20], pitch: 1","at: [391, 452, 20], ev: .35, pitch: 1")
rep('post.py',"g = .235 / key","g = .245 / key")
for k,v in T.items(): open(k,'w').write(v)
