# render a sheet region with a model-coordinate grid; args pdf page ox oy(raw in) x0 y0 x1 y1 step out
import fitz,sys
a=sys.argv; d=fitz.open(a[1]); p=d[int(a[2])-1]; ox,oy=float(a[3]),float(a[4]); x0,y0,x1,y1=map(float,a[5:9]); st=float(a[9])
R=fitz.Rect((x0+ox)*1.5,(y0+oy)*1.5,(x1+ox)*1.5,(y1+oy)*1.5)
sh=p.new_shape(); import math
v=math.ceil(x0/st)*st
while v<x1: sh.draw_line(((v+ox)*1.5,R.y0),((v+ox)*1.5,R.y1)); p.insert_text(((v+ox)*1.5+.5,R.y0+6),str(int(v)),fontsize=5,color=(1,0,0)); v+=st
v=math.ceil(y0/st)*st
while v<y1: sh.draw_line((R.x0,(v+oy)*1.5),(R.x1,(v+oy)*1.5)); p.insert_text((R.x0+.5,(v+oy)*1.5-.5),str(int(v)),fontsize=5,color=(1,0,0)); v+=st
sh.finish(color=(0,.7,1),width=.15); sh.commit()
z=1500/max(R.width,R.height); p.get_pixmap(matrix=fitz.Matrix(z,z),clip=R).save(a[10])
