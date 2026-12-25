T={}
def rep(f,a,b):
    T.setdefault(f,open(f).read()); assert a in T[f],(f,a); T[f]=T[f].replace(a,b)
# lamps can be hidden from the camera while still lighting the room
rep('pt.metal',"if (back) { G = -G; N = -N; } float dv","if (m.t.w > 0 && (first || spec)) { r = ray(P + r.direction * .02f, r.direction, 0.f, 1e6f); continue; }\n      if (back) { G = -G; N = -N; } float dv")
rep('kit.js',"lamp(p, u, v, n, e, exp) {","lamp(p, u, v, n, e, exp, hide) {")
rep('kit.js',"const key = 'lamp' + [...e, exp || 1].map(q => q.toFixed(2)).join();","const key = 'lamp' + (hide ? 'h' : '') + [...e, exp || 1].map(q => q.toFixed(2)).join();")
rep('kit.js',"exp: exp || 1, lit: 1 })","exp: exp || 1, lit: 1, hide: hide ? 1 : 0 })")
rep('kit.js',"t: [o.tex, o.kind, o.lit]","t: [o.tex, o.kind, o.lit, o.hide || 0]")
rep('furn.js',"S.lamp([x - q, y - q, z - .04], [q * 2, 0, 0], [0, q * 2, 0], [0, 0, -1], glow.map(v => v * (o.e || 6)), 1);","S.lamp([x - q, y - q, z - .04], [q * 2, 0, 0], [0, q * 2, 0], [0, 0, -1], glow.map(v => v * (o.e || 6)), 1, 1);")
rep('furn.js',"[0, 0, -1], glow.map(v => v * (o.e || 9)), 1);","[0, 0, -1], glow.map(v => v * (o.e || 9)), 1, 1);")
rep('shell.js',"c: '#9a9a78', c2: '#b3ae8c'","c: '#9d9566', c2: '#b9ab7c'"); rep('shell.js',"c: '#2c3820'","c: '#5a6040'"); rep('shell.js',"c: '#7b8362', c2: '#a7ab8a'","c: '#858657', c2: '#a5a37a'"); rep('shell.js',"Math.min(150000, Math.round(A / 7))","Math.min(170000, Math.round(A / 4.6))"); rep('shell.js',"c: '#8b9172', c2: '#b9bd9e'","c: '#8f8f68', c2: '#b9b692'")
r='rooms.js'
rep(r,"zen: [.42, .6, .92], hor: [1.2, 1.12, 1.0]","zen: [.56, .68, .9], hor: [1.2, 1.13, 1.02]"); rep(r,"zen: [.44, .62, .95], hor: [1.15, 1.12, 1.05]","zen: [.56, .68, .9], hor: [1.16, 1.12, 1.04]")
rep(r,"F.disc(S, 546, 486, C, { r: 10, drop: 14","F.disc(S, 546, 436, C, { r: 10, drop: 12")
rep(r,"F.tree(S, 660, 677, 92,","art(615, 453.4, 36, 0, 38, 50, 'art1', { mt: 3 }); F.tree(S, 660, 677, 92,")
rep(r,"pot('jar', 'ceramicdark', 236, 284, 6, 1.25); F.branch(S, 236, 284, 22, { sd: 71, h: 28, stems: 6, leaf: 2.8, dens: 3, open: .45, mat: 'dryleaf' });","pot('jar', 'ceramicdark', 236, 247, 6, 1);")
rep(r,"{ x: 236, y: 258, z: 6, r: 1.5 }","{ x: 236, y: 266, z: 6, r: 1.5 }")
rep(r,"517, 223, 21, { sd: 14, h: 11, stems: 6, leaf: 1.7, dens: 3, open: .5, br: 4 }","517, 223, 21, { sd: 14, h: 10, stems: 4, leaf: 1.7, dens: 2, open: .5, br: 4 }")
rep('post.py',"** .72","** .62"); rep('post.py',"1 - .11 * m['wb'], 1, 1 + .16 * m['wb']","1 + .04 - .11 * m['wb'], 1, .95 + .16 * m['wb']")
m='main.js'
rep(m,"c('bath', { eye: [172, 228, 54], at: [116, 60, 54]","c('bath', { eye: [188, 227, 54], at: [129, 143, 54]")
rep(m,"at: [110, 286, 54], mm: 24, light: EVE }","at: [110, 286, 54], mm: 24, ev: -.55, light: EVE }")
rep(m,"c('kitchen', {","c('entry2', { eye: [540, 340, 54], at: [548, 580, 54], mm: 28, light: EVE });\nc('dining2', { eye: [752, 440, 52], at: [660, 370, 52], mm: 24, light: MOR });\nc('kitchen', {")
for k,v in T.items(): open(k,'w').write(v)
