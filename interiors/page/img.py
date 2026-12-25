"""Make the page's images: img.py <source folder> [names]; full-size JPEG plus a 1000 px WebP"""
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
src=sys.argv[1]; N=sys.argv[2].split(',') if len(sys.argv)>2 else 'entry entry2 kitchen kitchen2 family family2 living living2 dining dining2 bedroom bedroom2 bath bath2 closet closet2 office office2 doll dollrear'.split()
def go(n):
    f=next((src+'/'+n+e for e in ('.png','.jpg') if os.path.exists(src+'/'+n+e)),None)
    if not f: return n+' missing'
    im=Image.open(f).convert('RGB'); im.save('img/%s.jpg'%n,quality=88,optimize=True,progressive=True,subsampling=0); w=min(1000,im.width); im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save('img/%s-1000.webp'%n,quality=84,method=5); return '%s %dx%d %dk'%(n,*im.size,os.path.getsize('img/%s.jpg'%n)//1024)
with ThreadPoolExecutor(4) as p: print('\n'.join(p.map(go,N)))
if 'living' in N: Image.open(src+'/living.png').convert('RGB').crop((0,394,2400,1600)).save('img/hero.jpg',quality=88,optimize=True,progressive=True,subsampling=0) # below the lantern
