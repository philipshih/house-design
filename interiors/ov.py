import json,sys
from PIL import Image,ImageDraw
import re
L=json.load(open('out/outline.json')); W=sys.argv[2:]
N=sys.argv[1].split(','); c=2; w=1000; S=Image.new('RGB',(w*c,667*((len(N)+c-1)//c)))
for i,n in enumerate(N):
    f='fin/%s.png'%n
    im=Image.open(f).convert('RGB').resize((1500,1000),Image.LANCZOS); d=ImageDraw.Draw(im)
    for k,col in (('c',(0,130,255)),('o',(255,0,90))):
        for a in re.findall(r'M(\S+) (\S+)L(\S+) (\S+?)(?=M|$)',L[n][k]) if n in L else []: d.line([float(v) for v in a],fill=col,width=2)
    S.paste(im.resize((w,667),Image.LANCZOS),(w*(i%c),667*(i//c)))
S.save('out/ov.jpg',quality=88)
