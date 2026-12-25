import fitz,sys,math,json
d=fitz.open(sys.argv[1]); p=d[1]
# lot corners by joining the dash-dot runs (width 2.16)
seg=[]; cur=[]
for g in p.get_drawings():
    if g['color'] is None: continue
    w=round(g['width'] or 0,2)
    if w==2.16:
        for it in g['items']:
            if it[0]=='l': seg.append((it[1].x,it[1].y,it[2].x,it[2].y))
            elif it[0]=='c': seg.append((it[1].x,it[1].y,it[4].x,it[4].y))
seg=[s for s in seg if 500<s[0]<1620 and 280<s[1]<1340]
pts=[(s[0],s[1]) for s in seg]+[(s[2],s[3]) for s in seg]
print(len(seg), 'minx',min(pts),'maxx',max(pts),'miny',min(pts,key=lambda q:q[1]),'maxy',max(pts,key=lambda q:q[1]))
# house: fit rotation and offset. PF wall line and garage/kitchen corners
th=math.atan2(689.3-593.6,965.7-873.2); Yd=(math.cos(th),math.sin(th)); Xd=(Yd[1],-Yd[0]); s=.6
black=[]
for g in p.get_drawings():
    if g['color'] is None: continue
    if round(g['width'] or 0,2)==.96:
        for it in g['items']:
            if it[0]=='l' and 640<it[1].x<1180 and 430<it[1].y<1130: black.append((it[1].x,it[1].y,it[2].x,it[2].y))
u=lambda x,y:((x*Xd[0]+y*Xd[1])/s,(x*Yd[0]+y*Yd[1])/s)
U=[u(a,b) for a,b,_,_ in black]+[u(c,e) for _,_,c,e in black]
xs=sorted(q[0] for q in U); ys=sorted(q[1] for q in U)
print('theta',math.degrees(th),'x',xs[0],xs[-1],xs[-1]-xs[0],'y',ys[0],ys[-1],ys[-1]-ys[0])
ox,oy=xs[-1]-774,ys[-1]-878.9
hull=[q for q in pts]
def m(x,y): a,b=u(x,y); return round(a-ox,1),round(b-oy,1)
# polygon order: walk segments
C={'top':min(pts,key=lambda q:q[1]),'left':min(pts),'right':max(pts),'bottom':max(pts,key=lambda q:q[1])}
print({k:m(*v) for k,v in C.items()})
arc=[]
for s0 in seg:
    a=m(s0[0],s0[1]); b=m(s0[2],s0[3]); arc.append((a,b))
B=C['bottom']; R=C['right']
curve=sorted({m(x,y) for x,y in pts if x>B[0]-2 and y>R[1]-2}, key=lambda q:q[0])
print(len(curve),curve[::3],curve[-1])
