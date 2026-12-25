import json,sys,collections
def get(f,ox,oy):
    o=set()
    D=collections.defaultdict(list)
    for s in json.load(open(f)):
        if s[4][0]=='s' and s[4][1]=='#000000' and abs(s[4][3]-.96)<.02:
            x0,y0,x1,y1=s[0]-ox,s[1]-oy,s[2]-ox,s[3]-oy
            if min(x0,x1)<-5 or max(x0,x1)>800 or min(y0,y1)<-5 or max(y0,y1)>900: continue
            if abs(y0-y1)<.06: D[('H',round(y0,1))].append((min(x0,x1),max(x0,x1)))
            elif abs(x0-x1)<.06: D[('V',round(x0,1))].append((min(y0,y1),max(y0,y1)))
    out=[]
    for k,l in D.items():
        l.sort();m=[]
        for a,b in l:
            if m and a<=m[-1][1]+.3:m[-1][1]=max(m[-1][1],b)
            else:m.append([a,b])
        out+=[(k[0],k[1],round(a,1),round(b,1)) for a,b in m if b-a>2.5]
    return out
A=get(sys.argv[1],237.0,120.4);B=get(sys.argv[2],float(sys.argv[3]),float(sys.argv[4]))
near=lambda p,L:any(p[0]==q[0] and abs(p[1]-q[1])<.35 and abs(p[2]-q[2])<.6 and abs(p[3]-q[3])<.6 for q in L)
print('ONLY EXISTING');[print(p) for p in sorted(A) if not near(p,B)]
print('ONLY REMODEL');[print(p) for p in sorted(B) if not near(p,A)]
