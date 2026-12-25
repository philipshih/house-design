import re
s=open('history/first-design/rooms.js').read(); L=s.split('\n')
def line(prefix,new,nth=0):
    ix=[i for i,l in enumerate(L) if l.strip().startswith(prefix)]; assert len(ix)>nth,(prefix,len(ix)); L[ix[nth]]=new
def sub(prefix,a,b,cnt=None):
    ix=[i for i,l in enumerate(L) if l.strip().startswith(prefix)]; assert ix,prefix; i=ix[0]; assert a in L[i],(prefix,a[:60]); L[i]=L[i].replace(a,b) if cnt is None else L[i].replace(a,b,cnt)
# finger grooves in place of pulls
sub('const cab =',"pull: 'bar', mat","pull: 'finger', mat")
i=[k for k,l in enumerate(L) if l.strip().startswith('const L0 = ns ? x0')][0]
a="p1 = [c + w - g, z + h - g]; const bx"; assert a in L[i]
L[i]=L[i].replace(a,"p1 = [c + w - g, z + h - g]; const gl = a.glass && a.glass(k, j), dr = a.drawer === undefined ? h < 22 : a.drawer; if (a.pull === 'finger' && !gl && !(a.nop && a.nop(k, j))) { if (dr) p1[1] -= .8; else if (a.hinge ? a.hinge[k] : k % 2) p0[0] += .42; else p1[0] -= .42; } const bx").replace("const gl = a.glass && a.glass(k, j); bx(p0[0]","bx(p0[0]").replace("if (a.pull !== 'none' && !(a.nop && a.nop(k, j))) { const dr = a.drawer === undefined ? h < 22 : a.drawer; if (dr || gl)","if ((gl || a.pull === 'bar') && a.pull !== 'none' && !(a.nop && a.nop(k, j))) { if (dr || gl)")
O="  "
# family
line("put(F.frame(66, 37.5",O+"  put(F.frame(66, 37.5, 'art2', { f: .7, mat: 'blacksteel' }), X0 + 2.2, yc, 3, 34); srand(5); pot('jar', 'ceramicclay', X0 + 9, 161, 57.1, .8); pot('bowl', 'stoneware', X0 + 9, 279, 39.1, .85); S.add(F.shelfBooks(-7, 2, 9.2, 10, 17), null, { x: X1 - 4, y: 279, z: 75.1, r: 3 * PI / 2 }); bk([[11, 8, 1.4, 0], [10, 7.6, 1.2, 7]], X0 + 9, 161, 20.3, 1.5); }")
line("sh(160, 39.1","")
line("rug(468, 140",O+"rug(468, 140, 584, 290, 'rugivory'); put(F.sofa(92, 38, { pil: [[31, 'rust', 18, -.1]] }), 565, 215, 1); put(F.lowTable(50, 26, 12.5), 516, 215, 1); put(F.lounge('leather'), 512, 146, -.1); put(F.barrel('boucle'), 505, 284, 2.06);")
line("bk([[12.5, 9.6",O+"pot('bowl', 'ceramicdark', 516, 222, 12.5, .8);")
line("{ srand(3); const D","")
sub("F.tree(S, 484","F.tree(S, 484, 312, 84, { sd: 6, pot: 'stoneware' }); ","")
# kitchen
sub("goose(706.5","'plasterform', 60","'ceramicclay', 60")
line("pot('bowl', 'stoneware', 648",O+"  pot('bowl', 'stoneware', 654, 201, 36, 1); S.add(F.fruit(6, 4, 1.55, 'persimmon', 5), null, { x: 654, y: 201, z: 37.6 }); pot('jar', 'ceramic', 622, 199, 36, .8); F.branch(S, 622, 199, 45.6, { sd: 21, h: 14, stems: 2, leaf: 2, dens: 2, open: .42, br: 4 });")
line("{ const bd =",O+"  { const bd = (x, w, h, m, a) => S.add(shift(slab(rrect(w, h, 1.2, 6), [[.15, 0], [0, .2], [0, .7], [.15, .9]]), 0, 0, 0, 0, PI / 2 - a), m, { x, y: 77.6, z: 36 + h / 2 * Math.cos(a) }); bd(622, 11, 16, 'oakf', .12); } pot('jar', 'ceramicclay', 757, 116, 36, .7); one(lathe([[0, 0], [1.4, 0], [1.4, 6], [.5, 7.4], [.5, 8.6], [0, 8.6]], 28), 'ceramic', 727.5, 80, 36);")
i=[k for k,l in enumerate(L) if '/* window seat */' in l][0]
L[i]=L[i].replace("PI / 2 - .12), 'linen'","PI / 2 + .12), 'linen'").replace("S.add(shift(pillow(17, 17, 6.5, { sd: 8, chop: 1 }), 0, 0, 0, 0, PI / 2 - .36), 'rust', { x: 758.6, y: 252, z: 26.4, r: PI / 2 + .3 }); S.add(shift(pillow(18, 18, 6.5, { sd: 18, chop: 1 }), 0, 0, 0, 0, PI / 2 - .36), 'olive', { x: 758.6, y: 312, z: 26.4, r: PI / 2 - .25 });","S.add(shift(pillow(17, 17, 6, { sd: 8 }), 0, 0, 0, 0, PI / 2 + .34), 'rust', { x: 758.6, y: 254, z: 26.4, r: PI / 2 + .12 });"); assert "'olive'" not in L[i]
i=[k for k,l in enumerate(L) if 'F.pedTable(21, 29' in l][0]
L[i]=O+"  put(F.pedTable(21, 29, 'oakf'), 719, 282); put(F.dchair('linen'), 691, 266, 3 + .36); put(F.dchair('linen'), 692, 299, 3 - .36); F.lantern(S, 719, 282, 70, 9.5, 6.2, C, { e: 26 }); one(F.vase('round'), 'ceramicclay', 722, 279, 29, 0); [[652, 120], [700, 112], [700, 160], [652, 160], [716, 210], [716, 240]].forEach(q => down(...q)); }"
# dining
line("rug(630, 338",O+"rug(630, 338, 762, 437, 'rugline'); put(F.dtable(88, 39, 29), 696, 388); for (const x of [669, 696, 723]) { put(F.dchair('linenivory'), x, 364, 0); put(F.dchair('linenivory'), x, 412, 2); } F.bar(S, 696, 388, 62, 60, 0, C, { e: 26 });")
line("put(F.credenza(62",O+"put(F.credenza(62, 17, 26, { n: 2 }), 624.1, 388, 3); pot('tall', 'ceramicdark', 624, 406, 26, .85); F.branch(S, 624, 406, 41.6, { sd: 41, h: 20, stems: 2, leaf: 2, dens: 2, br: 4, open: .24, mat: 'autumnleaf' });")
line("pot('jar', 'ceramic', 692",O+"pot('bowl', 'ceramicclay', 700, 388, 29, 1); art(660, 327.5, 42, 0, 38, 46, 'art3', { mt: 3 }); [[640, 345], [752, 345], [640, 432], [752, 432]].forEach(q => down(...q));")
# living
line("rug(618, 474",O+"rug(618, 486, 744, 650, 'rugivory'); put(F.sofa(92, 38, { pil: [[-31, 'rust', 18, .1]] }), 690, 632, 2); put(F.lounge('leather'), 640, 549, 3 + .06); put(F.lounge('leather'), 640, 587, 3 - .06); put(F.lowTable(52, 28, 12.5, 'travertine'), 698, 581); F.tableLamp(S, 597, 654, 26, { h: 12, s: .85, e: 30 });")
line("put(F.credenza(74",O+"put(F.credenza(74, 18, 26, { n: 3 }), 596.6, 632, 3); art(587.9, 632, 40, 3, 54, 40, 'art4', { mt: 0 }); art(615, 453.4, 38, 0, 38, 50, 'art1', { mt: 3 }); pot('bowl', 'ceramicdark', 597, 612, 26, .95); F.tree(S, 660, 677, 84, { sd: 16, dens: 2, pot: 'ceramicdark', pr: 8.5 });")
line("bk([[13, 10, 1.6",O+"pot('jar', 'stoneware', 709, 583, 12.5, .8); F.branch(S, 709, 583, 22.2, { sd: 61, h: 20, stems: 2, leaf: 2.2, dens: 2, br: 3, open: .42 }); bk([[12, 9, 1.4, 5]], 684, 578, 12.5, .1); F.disc(S, 690, 560, C, { r: 15, drop: 8, e: doll ? .1 : 7 }); [[640, 480], [735, 480], [620, 600], [735, 650], [620, 660]].forEach(q => down(...q)); down(748, 545, 300); down(748, 570, 300);")
# entry and hall
sub("rug(528, 344","{ reed: 1, n: 2 }), 577.4","{ n: 2 }), 577.4"); sub("rug(528, 344","put(F.credenza(44, 12.5, 31","put(F.credenza(44, 12.5, 29"); sub("rug(528, 344","F.tableLamp(S, 577, 548, 31, { h: 10, s: .68, e: 30, mat: 'ceramic' }); tray(577, 566, 31, 4.6, 'brass'); pot('round', 'ceramicdark', 577.6, 575, 31, .72);","pot('jar', 'ceramicdark', 577.4, 572, 29, .72); F.branch(S, 577.4, 572, 37.6, { sd: 14, h: 20, stems: 2, leaf: 2.1, dens: 2, br: 3, open: .4, mat: 'autumnleaf' });")
sub("put(F.bench(46"," art(488, 439.9, 40, 2, 26, 38, 'art2', { mt: 2.5 }); art(328.4, 360, 40, 1, 30, 40, 'art4', { mt: 3 });","")
sub("put(F.bench(46"," art(509, 358, 40, 3, 34, 46, 'art3', { mt: 3 });",""); sub("put(F.bench(46"," art(400, 392.8, 40, 0, 34, 42, 'art1', { mt: 3 });","")
# office
i=[k for k,l in enumerate(L) if 'const zs = [47, 63, 79, 95]' in l][0]
L[i]=L[i].replace("const zs = [47, 63, 79, 95]; zs.concat([C - 1.4])","cab(X0 + .9, a, X1 + .3, b, 79.2, C - .3, 'e', [1, 1, 1, 1, 1], { drawer: 0, pull: 'none' }); const zs = [46.4, 62.6, 78.1]; zs")
line("srand(9); const base",O+"  srand(9); const base = [30.2, 47.5, 63.7]; const bs = (k, j, u, v, h, s) => S.add(F.shelfBooks(u, v, 9.2, h, s), null, { x: X1 - 2.4, y: a + (k + .5) * w, z: base[j], r: 3 * PI / 2 }), vs = (k, j, d, v, m, q) => pot(v, m, X0 + 8, a + (k + .5) * w + d, base[j], q); bs(0, 1, -11, 1, 11, 7); vs(1, 0, 0, 'jar', 'ceramicclay', .95); bs(2, 2, -6, 10, 10.6, 12); vs(2, 0, 4, 'bowl', 'ceramicdark', .85); vs(3, 1, -2, 'round', 'stoneware', 1); bs(4, 0, -11, 3, 11.4, 23); vs(4, 2, 0, 'dish', 'ceramic', 1); bs(1, 1, 0, 11, 10.8, 31); bk([[11, 8, 1.4, 0], [10, 7.4, 1.2, 7]], X0 + 8, a + 3.5 * w, base[2], 1.6); }")
line("rug(384, 466",O+"rug(384, 466, 494, 571, 'rugtaupe'); put(F.desk(68, 30, 29), 436, 517, 2); put(F.ochair(), 436, 547, 2.06); F.tableLamp(S, 462, 516, 29, { h: 11, s: .72, e: 30 }); S.add([[box(-6.6, -4.6, 0, 6.6, 4.6, .34, { r: .15 }), 'steel'], [shift(box(-6.6, 0, 0, 6.6, .2, 8.8, { r: .08 }), 0, -4.4, .4, 0, .24), 'steel', 1]], null, { x: 434, y: 519, z: 29.1, r: PI }); pot('cup', 'ceramicclay', 414, 513, 29, 1); F.bar(S, 436, 517, 76, 44, 0, C, { e: 22 }); pot('tall', 'stoneware', 489, 566, 0, 1.25); F.branch(S, 489, 566, 23, { sd: 26, h: 34, stems: 2, leaf: 2.4, dens: 2, br: 4, open: .3 }); [[392, 470], [392, 510], [392, 550], [480, 475], [440, 565]].forEach(q => down(...q));")
# primary bedroom
i=[k for k,l in enumerate(L) if 'for (let k = 0; k < 8; k++) B(443.1' in l][0]
L[i]=O+"for (let k = 0; k < 8; k++) B(443.1, 113.5 + k * 26.7, 4.5, 443.9, 113.5 + (k + 1) * 26.7 - .1, C - .2, 'walnut', { g: 'z', r: .05 }); for (let k = 0; k < 3; k++) S.add(nets((x, y, z) => sbox(x, y, z, 1.8, 24.9, 12, 1.1), [-3, -26, -13, 3, 26, 13], .6), 'linen', { x: 441.2, y: 170 + k * 50, z: 23.4 });"
line("rug(316, 146",O+"rug(300, 140, 424, 300, 'rugivory'); put(F.bed(76, 84, { throw: 'rust' }), 392.6, 220, 1); for (const y of [159, 281]) put(F.night(24, 17), 429.6, y, 1); F.tableLamp(S, 430, 159, F.nz, { s: .82, e: 28 }); F.tableLamp(S, 430, 281, F.nz, { s: .82, e: 28 });")
sub("fire('FP2'"," art(227, 266, 44, 3, 32, 42, 'art1', { mt: 3 }); pot('jar', 'ceramicdark', 236, 247, 6, 1); S.add(F.books([[14, 10, 1.8, 0, .1], [12, 9, 1.4, 6, .2]]), null, { x: 236, y: 266, z: 6, r: 1.5 });","")
line("put(F.barrel('boucle'), 282",O+"put(F.barrel('boucle'), 282, 66, -.34); put(F.barrel('boucle'), 342, 64, .36); put(F.stool(16, 13, 16), 312, 56); pot('round', 'ceramicclay', 312, 56, 16, .85); F.branch(S, 312, 56, 22, { sd: 81, h: 16, stems: 2, leaf: 2, dens: 2, br: 3, open: .4 }); F.floorLamp(S, 360, 40, 0, { e: 40 }); put(F.credenza(52, 18, 26, { n: 2 }), 235.8, 88, 3); pot('bowl', 'stoneware', 236, 92, 26, 1);")
# bath
sub("cab(80.8, 124.9","S.add(F.towels(2, 9, 13), null, { x: 92, y: 181, z: 35.4 }); pot('jar', 'ceramic', 91, 193.5, 35.4, .62); F.branch(S, 91, 193.5, 42.6, { sd: 91, h: 13, stems: 5, leaf: 2, dens: 3, open: .5 }); one(lathe([[0, 0], [1.2, 0], [1.2, 5], [.4, 6], [.4, 7.2], [0, 7.2]], 28), 'smoke', 90, 167.6, 35.4); one(lathe([[0, 0], [1, 0], [1, 4], [0, 4]], 28), 'travertine', 90.4, 171.4, 35.4); B(103.4 + 6, 152, .05, 103.4 + 30, 210, .5, 'linenwhite', { r: .2, g: 'y' });","pot('jar', 'ceramicclay', 91, 181, 35.4, .62); F.branch(S, 91, 181, 42.6, { sd: 91, h: 17, stems: 2, leaf: 1.9, dens: 2, br: 3, open: .4 }); one(lathe([[0, 0], [1.2, 0], [1.2, 5], [.4, 6], [.4, 7.2], [0, 7.2]], 28), 'ceramic', 88, 164, 35.4);")
sub("put(F.bench(30"," art(150, 236.2, 44, 2, 34, 40, 'art4', { mt: 3 });","")
sub("S.add({ ...surf(","S.add(F.towels(3, 9, 14), null, { x: 90, y: 53, z, r: PI / 2 }); pot('jar', 'ceramicclay', 146, 12, z, .9); F.branch(S, 146, 12, z + 10.5, { sd: 95, h: 22, stems: 6, leaf: 2.6, dens: 3, open: .5 }); S.add(F.candle(6), null, { x: 87, y: 13, z }); S.add(F.candle(8), null, { x: 91, y: 11, z }); B(108, 21, z + .9, 127, 23.4, z + 1.6, 'walnut'); }","S.add(F.towels(2, 9, 14), null, { x: 90, y: 53, z, r: PI / 2 }); for (let k = 0; k < 4; k++) B(108 + k * 1.7, 13.4, z + .95, 109.4 + k * 1.7, 54.6, z + 1.6, 'oakf', { g: 'y', r: .1 }); }")
sub("B(108, 74, .06","B(108, 74, .06, 142, 98, .6, 'linenwhite', { r: .25, g: 'x' }); drum(172, 74, 6.4, 17, 'travertine'); S.add(F.towels(3, 9, 11), null, { x: 172, y: 74, z: 17 }); art(81.3, 92, 40, 3, 26, 36, 'art1', { mt: 3 });","for (let k = 0; k < 11; k++) B(104, 72 + k * 2.3, .7, 140, 73.9 + k * 2.3, 1.5, 'oakf', { g: 'x', r: .12 }); for (const x of [109, 133.6]) B(x, 72.4, .06, x + 1.6, 97, .75, 'oakf', { g: 'y', r: .05 }); put(F.stool(15, 11, 14), 170, 74); S.add(F.towels(2, 9, 11), null, { x: 170, y: 74, z: 14 });")
# closet
i=[k for k,l in enumerate(L) if l.strip().startswith('const hang =')][0]; assert 'x += t + rnd(.2, .7)' in L[i]; L[i]=L[i].replace('x += t + rnd(.2, .7)','x += t + rnd(.5, 1.3)')
i=[k for k,l in enumerate(L) if l.strip().startswith('const N1 =')][0]; L[i]=L[i].replace("['charcoal', 'linentaupe', 'olive', 'wool', 'velvet', 'linen']","['charcoal', 'linentaupe', 'olive', 'wool', 'rust', 'linen']")
i=[k for k,l in enumerate(L) if l.strip().startswith('const wx =')][0]
for a in ["sh(263, 29.1, bag(10, 4.6, 7.4)); ","sh(256, 61.1, bag(13, 5.4, 9)); ","pot('round', 'ceramic', x0 + 8, 293, 61.1, .8); ","sh(280, 61.1, F.towels(3, 10, 12)); "]:
    assert a in L[i],a; L[i]=L[i].replace(a,'')
L[i]=L[i].replace("sh(287, 77.1, bag(12, 5, 8.6));","pot('jar', 'ceramicclay', x0 + 8, 287, 61.1, .85);")
# smaller bedrooms
i=[k for k,l in enumerate(L) if "for (const [y, q, h, bl, sd] of" in l][0]
L[i]=O+"for (const [y, q, h, bl, sd] of [[372.5, 0, 331, 'ochre', 3], [579, 2, 620.3, 'rust', 7]]) { const s = q ? -1 : 1; rug(88, y - 28 + s * 14, 172, y + 28 + s * 14, 'rugivory'); put(F.bed(60, 78, { throw: bl, sd }), 132, h + s * 45.8, q); S.add(nets((x, yy, z) => sbox(x, yy, z, 38, 1.7, 12, 1.1), [-39, -3, -13, 39, 3, 13], .8), 'linen', { x: 132, y: h + s * 1.8, z: 23.4 }); for (const x of [87.6, 176.6]) { put(F.night(13, 15), x, h + s * 7.8, q); F.tableLamp(S, x, h + s * 8, F.nz, { s: .72, e: 22 }); } F.disc(S, 150, y + s * 24, C, { r: 10, drop: 6, e: doll ? .1 : 7 }); }"
line("put(F.credenza(56",O+"put(F.credenza(56, 18, 28, { n: 2 }), 150, 465.6, 2); put(F.credenza(56, 18, 28, { n: 2 }), 150, 487.6, 0); put(F.lounge('leather'), 208, 455, 1.55); put(F.barrel('boucle'), 206, 500, .7); art(150, 474.3, 42, 2, 40, 30, 'art2'); pot('jar', 'ceramicclay', 136, 466, 28, .8); pot('tall', 'ceramicdark', 166, 488, 28, .7); put(F.desk(40, 20, 29), 214, 345, 0); put(F.dchair('linen'), 214, 362, 2);")
t='\n'.join(L); t=t.replace("tl;dr","")
t=t.replace("F.disc(S, 152, 273, C, { r: 11, drop: 6, e: doll ? .1 : 14 })","F.disc(S, 152, 273, C, { r: 10, drop: 6, e: doll ? .1 : 8 })")
# stone turns the chimney corner with its bedding level
q="{ r: .1, seg: 2, g: 'y' }, ob); t(a, f.a"; assert t.count(q)==1; t=t.replace(q,"{ r: .1, seg: 2, g: 'y', wrap: side > 0 ? x0 : x1 }, ob); t(a, f.a")
# close the half inch gap between the mirror panel and the wardrobe
q="B(222.2, 241.4, 0, 223, 303, Z"; assert t.count(q)==1; t=t.replace(q,"B(222.2, 241.4, 0, 223, 303.6, Z")
open('rooms.js','w').write(t)
