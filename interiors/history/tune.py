T={}
def rd(f): T.setdefault(f,open(f).read())
def rep(f,a,b):
    rd(f); assert a in T[f],(f,a); T[f]=T[f].replace(a,b)
s='shell.js'
for a,b in [("c: '#cbae8a', c2: '#97734e'","c: '#cbb698', c2: '#9f8263'"),("c: '#87603f', c2: '#4b2f1e'","c: '#7c6049', c2: '#463224'"),("c: '#6d4b31', c2: '#40281a'","c: '#624a37', c2: '#38281d'"),("c: '#dfd1ba', c2: '#b0946f'","c: '#ded3c1', c2: '#b7a184'"),("c: '#dbccb3', c2: '#ab8f6b'","c: '#dacebb', c2: '#b39c80'"),("c: '#eae2d5', r: .82","c: '#e9e3d9', r: .82"),("c: '#f2ede4', r: .9","c: '#f1ede7', r: .9"),("'#a5623f', '#7f452a'","'#94694f', '#704934'"),("c: '#99603a'","c: '#85604a'"),("'#cfae8c', '#a2714b'","'#cdb79d', '#a08163'"),("'#b98d4e', '#94692f'","'#b4945f', '#8f7040'"),("c: '#5e4a37', r: .33","c: '#574a3d', r: .33"),("c: '#5a6142', c2: '#85896a'","c: '#7b8362', c2: '#a7ab8a'"),("c: '#7a7b5a', c2: '#9a9774'","c: '#9a9a78', c2: '#b3ae8c'"),("m('oliveleaf',","m('gardenleaf', { c: '#8b9172', c2: '#b9bd9e', r: .5, tex: 12, tr: .3, spec: .3 }); m('oliveleaf',"),("m || 'oliveleaf', { x, y, z: -4 }","m || 'gardenleaf', { x, y, z: -4 }")]: rep(s,a,b)
f='furn.js'
for a,b in [("[['shade', 1.25], ['shadelow', .8]]","[['shade', .62], ['shadelow', .5]]"),("[1.55, 1.6, 1.7][i]","[.62, .64, .68][i]"),("[.85, .88, .94][i]","[.5, .52, .55][i]"),("const glow = [1, .74, .46]","const glow = [1, .76, .5]")]: rep(f,a,b)
r='rooms.js'
for a,b in [("F.tableLamp(S, 566, 274, 21, { h: 12, s: .85, mat: 'ceramicdark', e: 34 });","pot('round', 'ceramicdark', 565, 272, 21, .8); bk([[9, 6.6, 1.1, 0]], 569, 277, 21, .4);"),("F.tree(S, 597, 303, 88,","F.tree(S, 484, 312, 84,"),("517, 223, 21, { sd: 14, h: 19, stems: 5, leaf: 2.3, dens: 3, open: .55, br: 4 }","517, 223, 21, { sd: 14, h: 11, stems: 6, leaf: 1.7, dens: 3, open: .5, br: 4 }"),("sunc: [18, 14.4, 10.2, 1]","sunc: [11, 9, 6.7, 1]"),("sunc: [18, 15.6, 12.4, 1]","sunc: [11, 9.7, 8, 1]"),("put(F.barrel('boucle'), 498, 292, 2.12)","put(F.barrel('boucle'), 503, 286, 2.06)")]: rep(r,a,b)
rep('kit.js',"o.pull || .34","o.pull || .8")
p='post.py'
for a,b in [("lo, hi = -10.2, 4.3","lo, hi = -10.2, 5.6"),("p = 10.2 / 14.5","p = 10.2 / 15.8"),("k = 3.0; a = np.where(v > p, 1.6, 2.35)","k = 2.75; a = np.where(v > p, 1.75, 2.2)"),("** .55","** .72"),("* 1.08, 0, 1)","* 1.05, 0, 1)")]: rep(p,a,b)
for k,v in T.items(): open(k,'w').write(v)
print('ok',list(T))
