import json,sys,collections
S=json.load(open(sys.argv[1])); w=float(sys.argv[2]); m=float(sys.argv[3])
H=collections.Counter(); V=collections.Counter()
for s in S:
    if s[4][0]=='s' and s[4][1]=='#000000' and abs(s[4][3]-w)<.02:
        L=abs(s[0]-s[2])+abs(s[1]-s[3])
        if abs(s[1]-s[3])<.05 and L>m: H[round(s[1],1)]+=L
        if abs(s[0]-s[2])<.05 and L>m: V[round(s[0],1)]+=L
print('X faces',[(k,round(v)) for k,v in sorted(V.items())]); print('Y faces',[(k,round(v)) for k,v in sorted(H.items())])
