# crop sheets to the plan only, 2 px per model inch
import sys,fitz
from PIL import Image,ImageOps
pdf,out,sk=sys.argv[1:4]
d=fitz.open(pdf); W=(-90,-95,850,965)
for pg,ox,oy,n in ((3,237.0,120.4,'sheet-existing'),(4,301.56,131.52,'sheet-remodel')):
    r=fitz.Rect(*[(v+o)*1.5 for v,o in zip(W,(ox,oy,ox,oy))]); px=d[pg].get_pixmap(matrix=fitz.Matrix(4/3,4/3),clip=r,alpha=False)
    im=Image.frombytes('RGB',(px.width,px.height),px.samples); print(n,im.size); im.quantize(48,dither=0).save(f'{out}/{n}.png',optimize=True)
im=Image.open(sk).convert('RGB').rotate(-90,expand=True); print('sketch',im.size); im.quantize(64,dither=0).save(f'{out}/sketch.png',optimize=True)
