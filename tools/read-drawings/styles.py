import fitz,sys,collections
d=fitz.open(sys.argv[1])
for pn in (4,5):
    p=d[pn-1]; c=collections.Counter(); L=collections.Counter()
    for g in p.get_drawings():
        k=(g['type'],tuple(round(v,2) for v in (g.get('color') or ())),tuple(round(v,2) for v in (g.get('fill') or ())),round(g.get('width') or 0,2),g.get('dashes'))
        c[k]+=1
        for it in g['items']:
            if it[0]=='l': L[k]+=abs(it[1]-it[2])
    print('PAGE',pn)
    for k,n in c.most_common(45): print(n,round(L[k]),k)
