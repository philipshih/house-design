import fitz,json,sys,collections
d=fitz.open(sys.argv[1]); p=d[9]
print(p.rect,p.rotation)
st=collections.Counter()
for g in p.get_drawings():
    k=(g.get('layer'),tuple(round(c,2) for c in (g['color'] or ())),round(g['width'] or 0,2),g['dashes'])
    st[k]+=len(g['items'])
for k,v in st.most_common(40): print(v,k)
