# wall lines of a sheet, merged, in model inches -> source.js
import json,collections
def get(f,ox,oy):
    D=collections.defaultdict(list)
    for s in json.load(open(f)):
        if s[4][0]=='s' and s[4][1]=='#000000' and abs(s[4][3]-.96)<.02:
            x0,y0,x1,y1=s[0]-ox,s[1]-oy,s[2]-ox,s[3]-oy
            if min(x0,x1)<-5 or max(x0,x1)>800 or min(y0,y1)<-5 or max(y0,y1)>900: continue
            if abs(y0-y1)<.06: D[('H',round(y0,1))].append((min(x0,x1),max(x0,x1)))
            elif abs(x0-x1)<.06: D[('V',round(x0,1))].append((min(y0,y1),max(y0,y1)))
    out=[]
    for k,l in sorted(D.items()):
        l.sort();m=[]
        for a,b in l:
            if m and a<=m[-1][1]+.3:m[-1][1]=max(m[-1][1],b)
            else:m.append([a,b])
        dash=set()
        for i in range(len(m)):
            j=i
            while j+1<len(m) and 3<m[j+1][0]-m[j][1]<9 and m[j+1][1]-m[j+1][0]<26: j+=1
            if j-i>=3: dash.update(range(i,j+1))
        out+=[[k[0],k[1],round(a,1),round(b,1)]+([1] if n in dash else []) for n,(a,b) in enumerate(m) if b-a>2.5]
    return out
import sys
o={'existing':get('a11raw.json',237.0,120.4),'remodel':get('a21raw.json',301.56,131.52)}
open(sys.argv[1],'w').write('/* Wall lines read from sheets A1.1 and A2.1: [axis, position, from, to], model inches. Used by the Check view. */\nwindow.SOURCE='+json.dumps(o,separators=(',',':'))+';\n')
print({k:len(v) for k,v in o.items()})
