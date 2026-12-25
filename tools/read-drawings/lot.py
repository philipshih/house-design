import fitz,sys,math,collections
d=fitz.open(sys.argv[1]); p=d[1]
st=collections.Counter(); L=[]
for g in p.get_drawings():
    if g['color'] is None: continue
    w=round(g['width'] or 0,2); c=tuple(round(v,2) for v in g['color'])
    for it in g['items']:
        if it[0]=='l':
            a,b=it[1],it[2]; l=math.hypot(a.x-b.x,a.y-b.y); st[(c,w)]+=l
            L.append((c,w,a.x,a.y,b.x,b.y,l))
for k,v in st.most_common(12): print(k,round(v))
xs=[q for q in L if q[2]>500 and q[2]<1600 and q[3]>280 and q[3]<1350 and q[4]<1600]
for k in sorted(set((q[0],q[1]) for q in xs)):
    m=[q for q in xs if (q[0],q[1])==k]; print(k,len(m),[tuple(round(v,1) for v in q[2:]) for q in sorted(m,key=lambda q:-q[6])[:6]])
