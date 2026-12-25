import json,sys
from PIL import Image,ImageDraw
L=json.load(open('out/lines.json')); C={'o':(255,0,90),'c':(0,150,255),'f':(0,190,90)}
for n in sys.argv[1].split(','):
    im=Image.open('out/%s.jpg'%n).resize((1000,667)); d=ImageDraw.Draw(im)
    for a,b,c,e,k in L[n]: d.line((a*1000,b*667,c*1000,e*667),fill=C[k],width=1)
    im.save('out/ov_%s.jpg'%n,quality=90)
