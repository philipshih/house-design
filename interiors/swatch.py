"""Develop the material samples: one gain per lighting position, set so the wall paint comes out at its specified colour"""
import numpy as np
from PIL import Image
FLAT='oak limefloor quartzite rugivory'.split(); UP='walnut walnutreed oakf travertine plaster boucle leather bronze ceramicclay washi drapecloth'.split()
def load(n): w,h=map(int,open('out/%s.size'%n).read().split()); return np.fromfile('out/%s.rgb'%n,np.float32).reshape(h,w,3).astype(float)
paint=(np.array([0xe6,0xd6,0xc1])/255.)**2.2
for ref,names in (('door',FLAT),('plaster',UP)):
    g=paint/np.median(load(ref).reshape(-1,3),0)
    for n in names:
        a=load(n)*g; a=np.where(a>.8,.8+.2*(1-np.exp(-(a-.8)/.2)),a); Image.fromarray((np.clip(a,0,1)**(1/2.2)*255+.5).astype(np.uint8)).resize((480,480),Image.LANCZOS).save('page/img/m-%s.webp'%n,quality=86,method=5)
print('samples written')
