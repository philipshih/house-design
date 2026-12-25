import json,sys,collections
S=json.load(open(sys.argv[1])); ox,oy=float(sys.argv[2]),float(sys.argv[3]); wid=[float(v) for v in sys.argv[4].split(',')]; colr=sys.argv[5].split(','); m=float(sys.argv[6]); box=[float(v) for v in sys.argv[7].split(',')]
V=collections.defaultdict(list);H=collections.defaultdict(list)
for s in S:
    x0,y0,x1,y1=s[0]-ox,s[1]-oy,s[2]-ox,s[3]-oy
    if s[4][0]!='s' or s[4][1] not in colr or not any(abs(s[4][3]-w)<.02 for w in wid): continue
    if min(x0,x1)<box[0] or max(x0,x1)>box[2] or min(y0,y1)<box[1] or max(y0,y1)>box[3]: continue
    if len(s[4])>4 and s[4][4]=='re':
        H[round(y0,1)].append((x0,x1));H[round(y1,1)].append((x0,x1));V[round(x0,1)].append((y0,y1));V[round(x1,1)].append((y0,y1)); continue
    if abs(y0-y1)<.06: H[round(y0,1)].append((min(x0,x1),max(x0,x1)))
    elif abs(x0-x1)<.06: V[round(x0,1)].append((min(y0,y1),max(y0,y1)))
def merge(l,g=.3):
    l=sorted(l);o=[]
    for a,b in l:
        if o and a<=o[-1][1]+g:o[-1][1]=max(o[-1][1],b)
        else:o.append([a,b])
    return [(round(a,1),round(b,1)) for a,b in o if b-a>=m]
for n,D in (('V',V),('H',H)):
    for k in sorted(D):
        r=merge(D[k])
        if r: print(n,k,' '.join(f'{a}-{b}' for a,b in r))
