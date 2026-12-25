"""Distance between the model's projected opening and ceiling lines and the nearest strong edge in each final (1500 px wide)"""
import json,re,sys,os,numpy as np
from PIL import Image,ImageFilter
L=json.load(open('out/outline.json')); names=sys.argv[1].split(',') if len(sys.argv)>1 else [n for n in L if os.path.exists('fin/%s.png'%n)]
for n in names:
    im=np.asarray(Image.open('fin/%s.png'%n).convert('L').resize((1500,1000),Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7))).astype(float); res={}
    for k in 'oc':
        off=[]; tot=0
        for a,b,c,d in re.findall(r'M(\S+) (\S+)L(\S+) (\S+?)(?=M|$)',L[n][k]):
            p=np.array([float(a),float(b)]); q=np.array([float(c),float(d)]); l=np.hypot(*(q-p))
            if l<60: continue
            u=(q-p)/l; nn=np.array([-u[1],u[0]]); t=np.arange(-14,15); prof=np.zeros(len(t)); m=0
            for s in np.linspace(.08,.92,60):
                P=p+(q-p)*s+nn*t[:,None]; x=P[:,0]; y=P[:,1]
                if x.min()<1 or y.min()<1 or x.max()>1497 or y.max()>997: continue
                xi=x.astype(int); yi=y.astype(int); fx=x-xi; fy=y-yi; prof+=im[yi,xi]*(1-fx)*(1-fy)+im[yi,xi+1]*fx*(1-fy)+im[yi+1,xi]*(1-fx)*fy+im[yi+1,xi+1]*fx*fy; m+=1
            if m<20: continue
            tot+=1; g=np.abs(np.gradient(prof/m)); j=int(g.argmax())
            if g[j]<(2.5 if k=='o' else 1.2) or j in (0,len(t)-1): continue
            off.append(abs(t[j]))
        res[k]=(len(off),tot,float(np.median(off)) if off else None)
    print('%-9s openings %2d of %2d edges found, median %s px   ceiling %2d of %2d, median %s px'%(n,*res['o'],*res['c']))
