# every straight segment on a sheet in model inches (18 pt = 1 ft), with style; origin set by caller
import fitz,sys,json
d=fitz.open(sys.argv[1]); pn=int(sys.argv[2]); ox=float(sys.argv[3]); oy=float(sys.argv[4]); out=sys.argv[5]
k=lambda c:'none' if not c else '#'+''.join('%02x'%round(v*255) for v in c)
S=[]
for g in d[pn-1].get_drawings():
    st=[g['type'],k(g.get('color')),k(g.get('fill')),round(g.get('width') or 0,2)]
    pts=[]
    for it in g['items']:
        if it[0]=='l': S.append([*[round(v,2) for v in ((it[1].x-ox)/1.5,(it[1].y-oy)/1.5,(it[2].x-ox)/1.5,(it[2].y-oy)/1.5)],st])
        elif it[0]=='re': r=it[1]; S.append([*[round(v,2) for v in ((r.x0-ox)/1.5,(r.y0-oy)/1.5,(r.x1-ox)/1.5,(r.y1-oy)/1.5)],st+['re']])
        elif it[0]=='c': S.append([*[round(v,2) for v in ((it[1].x-ox)/1.5,(it[1].y-oy)/1.5,(it[4].x-ox)/1.5,(it[4].y-oy)/1.5)],st+['c']])
        elif it[0]=='qu': q=it[1]; S.append([*[round(v,2) for v in ((q.ul.x-ox)/1.5,(q.ul.y-oy)/1.5,(q.lr.x-ox)/1.5,(q.lr.y-oy)/1.5)],st+['qu']])
json.dump(S,open(out,'w'))
W=[(round((w[0]-ox)/1.5,1),round((w[1]-oy)/1.5,1),round((w[2]-ox)/1.5,1),round((w[3]-oy)/1.5,1),w[4]) for w in d[pn-1].get_text('words')]
json.dump(W,open(out.replace('.json','_t.json'),'w'))
print(len(S),len(W))
