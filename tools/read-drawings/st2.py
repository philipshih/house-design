import fitz,sys,collections
d=fitz.open(sys.argv[1]); p=d[9]
S=[]
for g in p.get_drawings():
    if g['color']!=(0.0,0.0,0.0) and g['color'] is not None and max(g['color'])>.01: continue
    if g['color'] is None: continue
    w=round(g['width'] or 0,2)
    if w not in (.96,.48,.36): continue
    for it in g['items']:
        if it[0]=='l': S.append((w,it[1].x/1.5,it[1].y/1.5,it[2].x/1.5,it[2].y/1.5))
        elif it[0]=='re':
            r=it[1]; S.append((w,r.x0/1.5,r.y0/1.5,r.x1/1.5,r.y1/1.5))
V=collections.Counter()
for w,x0,y0,x1,y1 in S:
    if w==.96 and abs(x0-x1)<.05: V[round(x0,1)]+=abs(y1-y0)
print('V .96',sorted((k,round(v)) for k,v in V.items() if v>20)[:60])
H=collections.Counter()
for w,x0,y0,x1,y1 in S:
    if w==.96 and abs(y0-y1)<.05: H[round(y0,1)]+=abs(x1-x0)
print('H .96',sorted((k,round(v)) for k,v in H.items() if v>20)[:60])
import json; json.dump(S,open(sys.argv[2],'w'))
